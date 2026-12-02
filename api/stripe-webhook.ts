import type { IncomingMessage, ServerResponse } from 'node:http';
import Stripe from 'stripe';

const DEFAULT_SHOP_API_URL =
  'https://script.google.com/macros/s/AKfycbzHKoq_1huCA_NFh2M5afDw2IbXISyNmZ-f6XJ4LCD2cVMimxucFRBODZSylpCC3IYz/exec';

const MAX_BODY_BYTES = 256 * 1024;
const UPSTREAM_TIMEOUT_MS = 12_000;
const SESSION_ID_REGEX = /^[A-Za-z0-9_-]{8,200}$/;

// Prevent Vercel's automatic JSON body parsing so Stripe signature verification sees raw bytes
export const config = {
  api: {
    bodyParser: false,
  },
};

interface ServerlessRequest extends IncomingMessage {
  body?: unknown;
  method?: string;
}

interface ServerlessResponse extends ServerResponse {
  status?: (code: number) => ServerlessResponse;
  json?: (data: unknown) => void;
}

let cachedStripeKey = '';
let cachedStripeClient: Stripe | null = null;

function getStripeClient(): { stripe: Stripe; secretKey: string } | null {
  const secretKey = process.env.STRIPE_SECRET_KEY?.trim() || '';
  if (!secretKey) return null;
  if (!cachedStripeClient || cachedStripeKey !== secretKey) {
    cachedStripeKey = secretKey;
    cachedStripeClient = new Stripe(secretKey, {
      apiVersion: '2026-03-25.dahlia' as Stripe.LatestApiVersion,
    });
  }
  return { stripe: cachedStripeClient, secretKey };
}

function getHeader(req: IncomingMessage, name: string): string {
  const value = req.headers[name.toLowerCase()];
  if (Array.isArray(value)) return value[0] || '';
  return value || '';
}

function sendJson(res: ServerlessResponse, statusCode: number, payload: unknown): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  if (typeof res.json === 'function') {
    res.json(payload);
    return;
  }
  res.end(JSON.stringify(payload));
}

async function readRawBody(req: ServerlessRequest): Promise<Buffer> {
  if (Buffer.isBuffer(req.body)) {
    if (req.body.length > MAX_BODY_BYTES) {
      throw new Error('PAYLOAD_TOO_LARGE');
    }
    return req.body;
  }

  if (typeof req.body === 'string') {
    const buf = Buffer.from(req.body, 'utf8');
    if (buf.length > MAX_BODY_BYTES) {
      throw new Error('PAYLOAD_TOO_LARGE');
    }
    return buf;
  }

  if (req.body !== undefined && req.body !== null) {
    throw new Error('PARSED_BODY_UNSUPPORTED');
  }

  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let totalBytes = 0;

    req.on('data', (chunk: Buffer | string) => {
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      totalBytes += buf.length;
      if (totalBytes > MAX_BODY_BYTES) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(buf);
    });

    req.on('end', () => {
      resolve(Buffer.concat(chunks));
    });

    req.on('error', (err) => {
      reject(err);
    });
  });
}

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
    // Node fetch follows Google Apps Script's 302 redirect automatically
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

export default async function handler(req: ServerlessRequest, res: ServerlessResponse): Promise<void> {
  if ((req.method || '').toUpperCase() !== 'POST') {
    res.setHeader('Allow', 'POST');
    sendJson(res, 405, { ok: false, error: 'Method not allowed' });
    return;
  }

  const stripeBundle = getStripeClient();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim() || '';
  if (!stripeBundle || !webhookSecret) {
    console.error('Stripe webhook misconfigured: missing STRIPE_SECRET_KEY or STRIPE_WEBHOOK_SECRET');
    sendJson(res, 500, { ok: false, error: 'Stripe webhook not configured' });
    return;
  }

  const appsScriptBaseUrl = getValidatedAppsScriptBaseUrl();
  if (!appsScriptBaseUrl) {
    console.error('Stripe webhook misconfigured: invalid SHOP_API_URL');
    sendJson(res, 500, { ok: false, error: 'Shop upstream not configured' });
    return;
  }

  const signature = getHeader(req, 'stripe-signature').trim();
  if (!signature) {
    sendJson(res, 400, { ok: false, error: 'Missing Stripe-Signature header' });
    return;
  }

  let rawBody: Buffer;
  try {
    rawBody = await readRawBody(req);
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    if (msg === 'PAYLOAD_TOO_LARGE') {
      sendJson(res, 413, { ok: false, error: 'Webhook payload too large' });
      return;
    }
    console.error('Stripe webhook raw body read failure:', msg || 'unknown');
    sendJson(res, 500, { ok: false, error: 'Unable to read raw webhook payload' });
    return;
  }

  let event: Stripe.Event;
  try {
    event = stripeBundle.stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Invalid signature';
    console.error('Stripe webhook signature verification failed:', msg);
    sendJson(res, 400, { ok: false, error: 'Invalid webhook signature' });
    return;
  }

  if (
    event.type !== 'checkout.session.completed' &&
    event.type !== 'checkout.session.async_payment_succeeded'
  ) {
    sendJson(res, 200, { ok: true, received: true, ignored: event.type });
    return;
  }

  const session = event.data.object as Stripe.Checkout.Session;
  const sessionId = typeof session?.id === 'string' ? session.id.trim() : '';
  if (!SESSION_ID_REGEX.test(sessionId)) {
    sendJson(res, 400, { ok: false, error: 'Invalid checkout session ID' });
    return;
  }

  // Wait for checkout.session.async_payment_succeeded on delayed payment methods (e.g. SEPA)
  if (
    event.type === 'checkout.session.completed' &&
    session.payment_status !== 'paid' &&
    session.payment_status !== 'no_payment_required'
  ) {
    sendJson(res, 200, { ok: true, received: true, skipped: 'payment_pending' });
    return;
  }

  const verifyResult = await verifyAndRecordOrderInSheet(appsScriptBaseUrl, sessionId);

  if (verifyResult.ok && verifyResult.paid) {
    sendJson(res, 200, {
      ok: true,
      received: true,
      recorded: true,
      orderId: verifyResult.orderId || null,
    });
    return;
  }

  // Avoid failing synthetic Stripe Dashboard test pings when the server uses live keys
  if (
    !event.livemode &&
    sessionId.startsWith('cs_test_') &&
    stripeBundle.secretKey.startsWith('sk_live_') &&
    verifyResult.status === 200
  ) {
    console.warn('Skipped test-mode webhook session against live Apps Script backend:', sessionId);
    sendJson(res, 200, { ok: true, received: true, skipped: 'test_event_in_live_mode' });
    return;
  }

  console.error(
    'Stripe webhook failed to verify/record order in Google Sheet:',
    verifyResult.error || `status=${verifyResult.status}`
  );
  // Return 502 so Stripe retries delivery automatically
  sendJson(res, 502, { ok: false, error: 'Failed to record order in Google Sheet' });
}
