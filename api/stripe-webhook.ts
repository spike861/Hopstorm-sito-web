import Stripe from 'stripe';

const DEFAULT_SHOP_API_URL =
  'https://script.google.com/macros/s/AKfycbzHKoq_1huCA_NFh2M5afDw2IbXISyNmZ-f6XJ4LCD2cVMimxucFRBODZSylpCC3IYz/exec';

const MAX_BODY_BYTES = 256 * 1024;
const UPSTREAM_TIMEOUT_MS = 12_000;
const SESSION_ID_REGEX = /^[A-Za-z0-9_-]{8,200}$/;

function getValidatedAppsScriptBaseUrl(): string | null {
  const candidate = (process.env.SHOP_API_URL || DEFAULT_SHOP_API_URL).trim();
  if (!candidate) return null;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'https:' || parsed.hostname.toLowerCase() !== 'script.google.com') {
      return null;
    }
    if (!parsed.pathname.startsWith('/macros/s/')) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

interface AppsScriptVerifyResponse {
  ok?: boolean;
  paid?: boolean;
  error?: string;
  order?: {
    order_id?: string;
  };
}

async function verifyAndRecordOrderInSheet(
  appsScriptBaseUrl: string,
  sessionId: string
): Promise<{ ok: boolean; paid: boolean; orderId?: string; status: number; error?: string }> {
  const separator = appsScriptBaseUrl.includes('?') ? '&' : '?';
  const verifyUrl = `${appsScriptBaseUrl}${separator}action=verify&session_id=${encodeURIComponent(sessionId)}`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);

  try {
    // Node/server fetch follows Google Apps Script's 302 redirect automatically
    const upstreamRes = await fetch(verifyUrl, {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
      },
    });
    clearTimeout(timeoutId);

    if (!upstreamRes.ok) {
      return {
        ok: false,
        paid: false,
        status: upstreamRes.status,
        error: `Apps Script HTTP ${upstreamRes.status}`,
      };
    }

    const parsed = (await upstreamRes.json()) as AppsScriptVerifyResponse;
    return {
      ok: Boolean(parsed?.ok),
      paid: Boolean(parsed?.paid),
      orderId: parsed?.order?.order_id ? String(parsed.order.order_id) : undefined,
      status: 200,
      error: parsed?.error,
    };
  } catch (err) {
    clearTimeout(timeoutId);
    const message = err instanceof Error ? err.message : 'Network error';
    return {
      ok: false,
      paid: false,
      status: 504,
      error: message,
    };
  }
}

export async function handleStripeWebhookRaw(
  rawBody: string | Buffer,
  signatureHeader: string
): Promise<{ status: number; body: Record<string, unknown> }> {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim() || '';
  if (!webhookSecret) {
    console.error('Stripe webhook misconfigured: missing STRIPE_WEBHOOK_SECRET');
    return { status: 500, body: { ok: false, error: 'Stripe webhook not configured' } };
  }

  const appsScriptBaseUrl = getValidatedAppsScriptBaseUrl();
  if (!appsScriptBaseUrl) {
    console.error('Stripe webhook misconfigured: invalid SHOP_API_URL');
    return { status: 500, body: { ok: false, error: 'Shop upstream not configured' } };
  }

  const signature = signatureHeader.trim();
  if (!signature) {
    return { status: 400, body: { ok: false, error: 'Missing Stripe-Signature header' } };
  }

  let event: Stripe.Event;
  try {
    event = Stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Invalid signature';
    console.error('Stripe webhook signature verification failed:', msg);
    return { status: 400, body: { ok: false, error: 'Invalid webhook signature' } };
  }

  if (
    event.type !== 'checkout.session.completed' &&
    event.type !== 'checkout.session.async_payment_succeeded'
  ) {
    return { status: 200, body: { ok: true, received: true, ignored: event.type } };
  }

  const session = event.data.object as Stripe.Checkout.Session;
  const sessionId = typeof session?.id === 'string' ? session.id.trim() : '';
  if (!SESSION_ID_REGEX.test(sessionId)) {
    return { status: 400, body: { ok: false, error: 'Invalid checkout session ID' } };
  }

  // Wait for checkout.session.async_payment_succeeded on delayed payment methods (e.g. SEPA)
  if (
    event.type === 'checkout.session.completed' &&
    session.payment_status !== 'paid' &&
    session.payment_status !== 'no_payment_required'
  ) {
    return { status: 200, body: { ok: true, received: true, skipped: 'payment_pending' } };
  }

  const verifyResult = await verifyAndRecordOrderInSheet(appsScriptBaseUrl, sessionId);

  if (verifyResult.ok && verifyResult.paid) {
    return {
      status: 200,
      body: {
        ok: true,
        received: true,
        recorded: true,
        orderId: verifyResult.orderId || null,
      },
    };
  }

  // Avoid failing synthetic Stripe Dashboard test pings when the Apps Script backend is in live mode
  const stripeKey = process.env.STRIPE_SECRET_KEY?.trim() || '';
  const isLiveBackend = !stripeKey || stripeKey.startsWith('sk_live_');
  if (
    !event.livemode &&
    sessionId.startsWith('cs_test_') &&
    isLiveBackend &&
    verifyResult.status === 200
  ) {
    console.warn('Skipped test-mode webhook session against live Apps Script backend:', sessionId);
    return { status: 200, body: { ok: true, received: true, skipped: 'test_event_in_live_mode' } };
  }

  console.error(
    'Stripe webhook failed to verify/record order in Google Sheet:',
    verifyResult.error || `status=${verifyResult.status}`
  );
  // Return 502 so Stripe retries delivery automatically
  return { status: 502, body: { ok: false, error: 'Failed to record order in Google Sheet' } };
}

function jsonResponse(payload: Record<string, unknown>, status: number, extraHeaders?: Record<string, string>): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}

export async function POST(request: Request): Promise<Response> {
  const contentLength = Number(request.headers.get('content-length') || '0');
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return jsonResponse({ ok: false, error: 'Webhook payload too large' }, 413);
  }

  const signature = request.headers.get('stripe-signature') || '';
  if (!signature.trim()) {
    return jsonResponse({ ok: false, error: 'Missing Stripe-Signature header' }, 400);
  }

  let rawBytes: ArrayBuffer;
  try {
    rawBytes = await request.arrayBuffer();
  } catch {
    return jsonResponse({ ok: false, error: 'Unable to read raw webhook payload' }, 400);
  }

  if (rawBytes.byteLength > MAX_BODY_BYTES) {
    return jsonResponse({ ok: false, error: 'Webhook payload too large' }, 413);
  }

  const rawBody = new TextDecoder('utf-8').decode(rawBytes);
  const result = await handleStripeWebhookRaw(rawBody, signature);
  return jsonResponse(result.body, result.status);
}

export function GET(): Response {
  return jsonResponse({ ok: false, error: 'Method not allowed' }, 405, { Allow: 'POST' });
}
