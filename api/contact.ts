import type { IncomingMessage, ServerResponse } from 'node:http';
import { z } from 'zod';
import { Resend } from 'resend';
import { Redis } from '@upstash/redis';
import { Ratelimit } from '@upstash/ratelimit';

interface ServerlessRequest extends IncomingMessage {
  body?: unknown;
  ip?: string;
}

interface ServerlessResponse extends ServerResponse {
  status?: (code: number) => ServerlessResponse;
  json?: (data: unknown) => void;
}

const MAX_BODY_BYTES = 32 * 1024;
const RATE_LIMIT_MAX = 5;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;

// In-memory fallback used only when Upstash Redis / Vercel KV env vars are absent (e.g. local preview)
const localRateMap = new Map<string, number[]>();

let cachedRatelimit: Ratelimit | null | undefined;

function getDistributedRatelimit(): Ratelimit | null {
  if (cachedRatelimit !== undefined) return cachedRatelimit;

  const url =
    process.env.UPSTASH_REDIS_REST_URL?.trim() ||
    process.env.KV_REST_API_URL?.trim();
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN?.trim() ||
    process.env.KV_REST_API_TOKEN?.trim();

  if (!url || !token) {
    cachedRatelimit = null;
    return null;
  }

  const redis = new Redis({ url, token });
  cachedRatelimit = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(RATE_LIMIT_MAX, '10 m'),
    analytics: false,
    prefix: 'hopstorm:contact',
  });
  return cachedRatelimit;
}

async function checkRateLimit(ip: string): Promise<{ allowed: boolean; retryAfterSec: number }> {
  const ratelimit = getDistributedRatelimit();
  if (ratelimit) {
    try {
      const result = await ratelimit.limit(ip);
      const retryAfterSec = Math.max(1, Math.ceil((result.reset - Date.now()) / 1000));
      return { allowed: result.success, retryAfterSec };
    } catch (err) {
      console.error('Rate limiter Redis error, falling back to local window:', err instanceof Error ? err.message : 'unknown');
    }
  }

  const now = Date.now();
  const recent = (localRateMap.get(ip) || []).filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  if (recent.length >= RATE_LIMIT_MAX) {
    localRateMap.set(ip, recent);
    const oldest = recent[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + RATE_LIMIT_WINDOW_MS - now) / 1000));
    return { allowed: false, retryAfterSec };
  }

  recent.push(now);
  localRateMap.set(ip, recent);
  if (localRateMap.size > 1000) {
    for (const [key, timestamps] of localRateMap.entries()) {
      if (timestamps.every((ts) => now - ts >= RATE_LIMIT_WINDOW_MS)) {
        localRateMap.delete(key);
      }
    }
  }

  return { allowed: true, retryAfterSec: 0 };
}

function getHeader(req: IncomingMessage, name: string): string {
  const value = req.headers[name.toLowerCase()];
  if (Array.isArray(value)) return value[0] || '';
  return value || '';
}

function getClientIp(req: ServerlessRequest): string {
  const forwarded = getHeader(req, 'x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  const realIp = getHeader(req, 'x-real-ip').trim();
  if (realIp) return realIp;
  const vercelIp = getHeader(req, 'x-vercel-forwarded-for').split(',')[0]?.trim();
  if (vercelIp) return vercelIp;
  return req.ip || req.socket?.remoteAddress || 'unknown';
}

function isSameOriginPost(req: IncomingMessage): boolean {
  const secFetchSite = getHeader(req, 'sec-fetch-site').trim().toLowerCase();
  if (secFetchSite === 'cross-site') {
    return false;
  }
  const origin = getHeader(req, 'origin').trim();
  if (!origin) return true;
  try {
    const originHost = new URL(origin).host.toLowerCase();
    const forwardedHost = getHeader(req, 'x-forwarded-host').split(',')[0]?.trim().toLowerCase();
    const host = (forwardedHost || getHeader(req, 'host')).trim().toLowerCase();
    return Boolean(host) && originHost === host;
  } catch {
    return false;
  }
}

export function stripHtml(input: string): string {
  return input
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]*>/g, '')
    .replace(/[<>]/g, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim();
}

function stripSingleLine(input: string): string {
  return stripHtml(input)
    .replace(/[\r\n]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/\//g, '&#x2F;');
}

function isValidItalianPhone(raw: string): boolean {
  if (!/^[+0-9\s().-]+$/.test(raw)) return false;
  const compact = raw.replace(/[\s().-]/g, '');
  // Italian landline (0...) or mobile (3...), with optional +39 / 0039 international prefix
  return /^(?:\+39|0039)?(?:0\d{5,11}|3\d{8,10})$/.test(compact);
}

const singleLineText = (maxLen: number, requiredMsg: string, maxMsg: string) =>
  z
    .string({ error: requiredMsg })
    .transform(stripSingleLine)
    .pipe(
      z
        .string()
        .min(1, requiredMsg)
        .max(maxLen, maxMsg)
    );

const optionalSingleLineText = (maxLen: number, maxMsg: string) =>
  z
    .union([z.string(), z.undefined(), z.null()])
    .transform((val) => (typeof val === 'string' ? stripSingleLine(val) : ''))
    .pipe(z.string().max(maxLen, maxMsg));

const optionalNotesText = z
  .union([z.string(), z.undefined(), z.null()])
  .transform((val) => (typeof val === 'string' ? stripHtml(val) : ''))
  .pipe(z.string().max(1000, 'Il messaggio non può superare 1000 caratteri.'));

const emailSchema = z
  .string({ error: 'Inserisci un indirizzo email valido.' })
  .transform(stripSingleLine)
  .pipe(
    z
      .string()
      .min(1, 'Inserisci un indirizzo email valido.')
      .max(120, 'L\'indirizzo email non può superare 120 caratteri.')
      .email('Inserisci un indirizzo email valido.')
  );

const phoneSchema = z
  .string({ error: 'Inserisci un numero di telefono valido.' })
  .transform(stripSingleLine)
  .pipe(
    z
      .string()
      .min(6, 'Inserisci un numero di telefono italiano valido.')
      .max(20, 'Il numero di telefono non può superare 20 caratteri.')
      .refine(isValidItalianPhone, 'Inserisci un numero di telefono italiano valido (fisso o cellulare).')
  );

const privacyConsentSchema = z
  .union([z.boolean(), z.string(), z.undefined(), z.null()])
  .transform((val) => val === true || val === 'true' || val === 'on' || val === '1')
  .refine((val) => val === true, {
    message: 'È necessario accettare la Privacy Policy per procedere.',
  });

const turnstileTokenSchema = z
  .string({ error: 'Completa la verifica anti-bot Cloudflare Turnstile.' })
  .transform(stripSingleLine)
  .pipe(
    z
      .string()
      .min(1, 'Completa la verifica anti-bot Cloudflare Turnstile.')
      .max(2048, 'Token di verifica non valido.')
  );

const allowedBeers = ['Fresh Wave', 'Red Moon', 'Enjoy'] as const;

const birreSchema = z
  .union([z.array(z.string()), z.string(), z.undefined(), z.null()])
  .transform((val) => {
    const items = Array.isArray(val) ? val : typeof val === 'string' && val.trim() ? [val] : [];
    return items
      .map(stripSingleLine)
      .filter((item): item is (typeof allowedBeers)[number] =>
        (allowedBeers as readonly string[]).includes(item)
      );
  })
  .pipe(z.array(z.enum(allowedBeers)).max(3));

const contactFormSchema = z.object({
  formType: z.literal('contact'),
  interesse: z.enum(['Fornitura per Locali', 'Fornitura per Privati'], {
    error: 'Seleziona a cosa sei interessato per procedere.',
  }),
  nome: singleLineText(80, 'Inserisci il tuo nome.', 'Il nome non può superare 80 caratteri.'),
  cognome: singleLineText(80, 'Inserisci il tuo cognome.', 'Il cognome non può superare 80 caratteri.'),
  telefono: phoneSchema,
  locale: optionalSingleLineText(80, 'Il nome del locale non può superare 80 caratteri.'),
  email: emailSchema,
  messaggio: optionalNotesText,
  privacyAccepted: privacyConsentSchema,
  turnstileToken: turnstileTokenSchema,
});

const partnerFormSchema = z.object({
  formType: z.literal('partner'),
  nomeLocale: singleLineText(80, 'Inserisci il nome del locale o azienda.', 'Il nome del locale non può superare 80 caratteri.'),
  referente: singleLineText(80, 'Inserisci il nome del referente.', 'Il nome del referente non può superare 80 caratteri.'),
  email: emailSchema,
  telefono: phoneSchema,
  zona: singleLineText(80, 'Inserisci zona o città.', 'La zona non può superare 80 caratteri.'),
  birre: birreSchema,
  note: optionalNotesText,
  privacyAccepted: privacyConsentSchema,
  turnstileToken: turnstileTokenSchema,
});

const requestPayloadSchema = z.discriminatedUnion('formType', [
  contactFormSchema,
  partnerFormSchema,
]);

function parseUrlEncodedParams(rawBody: string): Record<string, unknown> {
  const params = new URLSearchParams(rawBody);
  const result: Record<string, unknown> = {};
  for (const key of new Set(params.keys())) {
    const values = params.getAll(key);
    if (key === 'birre') {
      result[key] = values;
    } else {
      result[key] = values[values.length - 1];
    }
  }
  return result;
}

async function readRawBody(req: IncomingMessage): Promise<string> {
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
      resolve(Buffer.concat(chunks).toString('utf8'));
    });

    req.on('error', (err) => {
      reject(err);
    });
  });
}

async function parseRequestBody(req: ServerlessRequest): Promise<Record<string, unknown>> {
  const contentType = getHeader(req, 'content-type').toLowerCase();

  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === 'string') {
      if (contentType.includes('application/x-www-form-urlencoded')) {
        return parseUrlEncodedParams(req.body);
      }
      return JSON.parse(req.body) as Record<string, unknown>;
    }
    if (Buffer.isBuffer(req.body)) {
      const text = req.body.toString('utf8');
      if (contentType.includes('application/x-www-form-urlencoded')) {
        return parseUrlEncodedParams(text);
      }
      return JSON.parse(text) as Record<string, unknown>;
    }
    if (typeof req.body === 'object') {
      return req.body as Record<string, unknown>;
    }
  }

  const rawText = await readRawBody(req);
  if (!rawText.trim()) return {};

  if (contentType.includes('application/x-www-form-urlencoded')) {
    return parseUrlEncodedParams(rawText);
  }
  return JSON.parse(rawText) as Record<string, unknown>;
}

function normalizeIncomingFields(raw: Record<string, unknown>): Record<string, unknown> {
  const token =
    raw['cf-turnstile-response'] ??
    raw.turnstileToken ??
    '';

  return {
    ...raw,
    turnstileToken: token,
  };
}

function wantsJsonResponse(req: IncomingMessage): boolean {
  const accept = getHeader(req, 'accept').toLowerCase();
  const contentType = getHeader(req, 'content-type').toLowerCase();
  return accept.includes('application/json') || contentType.includes('application/json');
}

function sendJson(res: ServerlessResponse, statusCode: number, payload: unknown): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

function sendHtmlOutcome(
  res: ServerlessResponse,
  statusCode: number,
  title: string,
  message: string,
  backHref: string
): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  const html = `<!doctype html>
<html lang="it">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(title)} | Hop Storm</title>
  <style>
    body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #050505; color: #fff; font-family: system-ui, -apple-system, sans-serif; padding: 24px; }
    .card { max-width: 520px; width: 100%; background: #0d0d0d; border: 1px solid rgba(255,255,255,0.12); border-radius: 20px; padding: 32px; text-align: center; }
    h1 { margin: 0 0 12px; font-size: 24px; color: #D4A24E; }
    p { margin: 0 0 24px; line-height: 1.6; color: rgba(255,255,255,0.85); }
    a { display: inline-block; background: #D4A24E; color: #000; text-decoration: none; font-weight: 700; padding: 12px 24px; border-radius: 12px; }
  </style>
</head>
<body>
  <main class="card">
    <h1>${escapeHtml(title)}</h1>
    <p>${escapeHtml(message)}</p>
    <a href="${escapeHtml(backHref)}">Torna al sito</a>
  </main>
</body>
</html>`;
  res.end(html);
}

function sendOutcome(
  req: IncomingMessage,
  res: ServerlessResponse,
  statusCode: number,
  ok: boolean,
  message: string,
  backHref = '/#contatti',
  fieldErrors?: Record<string, string>
): void {
  if (wantsJsonResponse(req)) {
    sendJson(res, statusCode, ok ? { ok: true, message } : { ok: false, error: message, fieldErrors });
    return;
  }
  sendHtmlOutcome(
    res,
    statusCode,
    ok ? 'Richiesta inviata' : 'Impossibile inviare la richiesta',
    message,
    backHref
  );
}

async function verifyTurnstileToken(token: string, remoteIp: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret) {
    throw new Error('MISSING_TURNSTILE_SECRET');
  }

  const body = new URLSearchParams({
    secret,
    response: token,
  });
  if (remoteIp && remoteIp !== 'unknown') {
    body.set('remoteip', remoteIp);
  }

  const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
    signal: AbortSignal.timeout(5000),
  });

  if (!response.ok) {
    return false;
  }

  const data = (await response.json()) as { success?: boolean };
  return data.success === true;
}

function buildEmailContent(data: z.infer<typeof requestPayloadSchema>): {
  subject: string;
  html: string;
  text: string;
} {
  if (data.formType === 'partner') {
    const beersLabel = data.birre.length > 0 ? data.birre.join(', ') : 'Nessuna selezionata';
    const notesValue = data.note || 'Nessuna nota aggiuntiva';
    const subject = `Nuova richiesta Horeca: ${data.nomeLocale}`;

    const html = `<!doctype html>
<html lang="it">
<body style="font-family:system-ui,-apple-system,sans-serif;background:#f6f6f6;padding:24px;color:#111;">
  <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:12px;padding:24px;border:1px solid #e5e5e5;">
    <h2 style="margin:0 0 16px;color:#111;">Nuova richiesta Partnership Horeca</h2>
    <table style="width:100%;border-collapse:collapse;font-size:14px;">
      <tr><td style="padding:8px 0;font-weight:700;width:160px;">Locale / Azienda:</td><td style="padding:8px 0;">${escapeHtml(data.nomeLocale)}</td></tr>
      <tr><td style="padding:8px 0;font-weight:700;">Referente:</td><td style="padding:8px 0;">${escapeHtml(data.referente)}</td></tr>
      <tr><td style="padding:8px 0;font-weight:700;">Email:</td><td style="padding:8px 0;">${escapeHtml(data.email)}</td></tr>
      <tr><td style="padding:8px 0;font-weight:700;">Telefono:</td><td style="padding:8px 0;">${escapeHtml(data.telefono)}</td></tr>
      <tr><td style="padding:8px 0;font-weight:700;">Zona / Città:</td><td style="padding:8px 0;">${escapeHtml(data.zona)}</td></tr>
      <tr><td style="padding:8px 0;font-weight:700;">Birre di interesse:</td><td style="padding:8px 0;">${escapeHtml(beersLabel)}</td></tr>
      <tr><td style="padding:8px 0;font-weight:700;vertical-align:top;">Note:</td><td style="padding:8px 0;white-space:pre-line;">${escapeHtml(notesValue)}</td></tr>
    </table>
  </div>
</body>
</html>`;

    const text = [
      'Nuova richiesta Partnership Horeca - Hop Storm',
      `Locale / Azienda: ${data.nomeLocale}`,
      `Referente: ${data.referente}`,
      `Email: ${data.email}`,
      `Telefono: ${data.telefono}`,
      `Zona / Città: ${data.zona}`,
      `Birre di interesse: ${beersLabel}`,
      `Note: ${notesValue}`,
    ].join('\n');

    return { subject, html, text };
  }

  const localeValue = data.locale || 'Non specificato';
  const msgValue = data.messaggio || 'Nessun messaggio aggiuntivo';
  const subject = `Nuovo contatto (${data.interesse}): ${data.nome} ${data.cognome}`;

  const html = `<!doctype html>
<html lang="it">
<body style="font-family:system-ui,-apple-system,sans-serif;background:#f6f6f6;padding:24px;color:#111;">
  <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:12px;padding:24px;border:1px solid #e5e5e5;">
    <h2 style="margin:0 0 16px;color:#111;">Nuovo messaggio dal sito Hop Storm</h2>
    <table style="width:100%;border-collapse:collapse;font-size:14px;">
      <tr><td style="padding:8px 0;font-weight:700;width:160px;">Interesse:</td><td style="padding:8px 0;">${escapeHtml(data.interesse)}</td></tr>
      <tr><td style="padding:8px 0;font-weight:700;">Nome:</td><td style="padding:8px 0;">${escapeHtml(data.nome)} ${escapeHtml(data.cognome)}</td></tr>
      <tr><td style="padding:8px 0;font-weight:700;">Email:</td><td style="padding:8px 0;">${escapeHtml(data.email)}</td></tr>
      <tr><td style="padding:8px 0;font-weight:700;">Telefono:</td><td style="padding:8px 0;">${escapeHtml(data.telefono)}</td></tr>
      <tr><td style="padding:8px 0;font-weight:700;">Nome Locale:</td><td style="padding:8px 0;">${escapeHtml(localeValue)}</td></tr>
      <tr><td style="padding:8px 0;font-weight:700;vertical-align:top;">Messaggio:</td><td style="padding:8px 0;white-space:pre-line;">${escapeHtml(msgValue)}</td></tr>
    </table>
  </div>
</body>
</html>`;

  const text = [
    'Nuovo messaggio dal sito Hop Storm',
    `Interesse: ${data.interesse}`,
    `Nome: ${data.nome} ${data.cognome}`,
    `Email: ${data.email}`,
    `Telefono: ${data.telefono}`,
    `Nome Locale: ${localeValue}`,
    `Messaggio: ${msgValue}`,
  ].join('\n');

  return { subject, html, text };
}

export default async function handler(req: ServerlessRequest, res: ServerlessResponse): Promise<void> {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    sendOutcome(req, res, 405, false, 'Metodo non consentito.');
    return;
  }

  if (!isSameOriginPost(req)) {
    sendOutcome(req, res, 403, false, 'Richiesta non autorizzata da origine esterna.');
    return;
  }

  const clientIp = getClientIp(req);
  const { allowed, retryAfterSec } = await checkRateLimit(clientIp);
  if (!allowed) {
    res.setHeader('Retry-After', String(retryAfterSec));
    sendOutcome(
      req,
      res,
      429,
      false,
      'Hai inviato troppe richieste in poco tempo. Riprova tra qualche minuto.'
    );
    return;
  }

  let rawBody: Record<string, unknown>;
  try {
    rawBody = await parseRequestBody(req);
  } catch (err) {
    if (err instanceof Error && err.message === 'PAYLOAD_TOO_LARGE') {
      sendOutcome(req, res, 413, false, 'I dati inviati superano la dimensione massima consentita.');
      return;
    }
    sendOutcome(req, res, 400, false, 'Formato della richiesta non valido.');
    return;
  }

  const backHref = rawBody.formType === 'partner' ? '/#per-i-locali' : '/#contatti';

  // Honeypot silent drop for automated spam bots
  const honeypot = rawBody.website;
  if (typeof honeypot === 'string' && honeypot.trim().length > 0) {
    sendOutcome(
      req,
      res,
      200,
      true,
      'Richiesta inviata con successo! Ti risponderemo al più presto.',
      backHref
    );
    return;
  }

  const normalized = normalizeIncomingFields(rawBody);
  const parsed = requestPayloadSchema.safeParse(normalized);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] || 'form');
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    const firstMessage = parsed.error.issues[0]?.message || 'Controlla i campi compilati e riprova.';
    sendOutcome(req, res, 400, false, firstMessage, backHref, fieldErrors);
    return;
  }

  try {
    const turnstileOk = await verifyTurnstileToken(parsed.data.turnstileToken, clientIp);
    if (!turnstileOk) {
      sendOutcome(
        req,
        res,
        400,
        false,
        'Verifica anti-bot non valida o scaduta. Completa nuovamente la verifica e riprova.',
        backHref,
        { turnstileToken: 'Verifica anti-bot non valida o scaduta.' }
      );
      return;
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    console.error('Turnstile verification error:', msg);
    sendOutcome(
      req,
      res,
      500,
      false,
      'Servizio di verifica anti-bot momentaneamente non disponibile.',
      backHref
    );
    return;
  }

  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  const contactToRaw = process.env.CONTACT_TO?.trim();
  const contactFrom = process.env.CONTACT_FROM?.trim() || 'Hop Storm <noreply@hopstorm.it>';

  if (!resendApiKey || !contactToRaw) {
    console.error('Contact endpoint misconfigured: missing RESEND_API_KEY or CONTACT_TO');
    sendOutcome(
      req,
      res,
      500,
      false,
      'Configurazione email del server incompleta. Contattaci telefonicamente.',
      backHref
    );
    return;
  }

  const recipients = contactToRaw
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean);

  if (recipients.length === 0) {
    sendOutcome(
      req,
      res,
      500,
      false,
      'Configurazione email del server incompleta.',
      backHref
    );
    return;
  }

  try {
    const resend = new Resend(resendApiKey);
    const { subject, html, text } = buildEmailContent(parsed.data);

    const { error } = await resend.emails.send({
      from: contactFrom,
      to: recipients,
      replyTo: parsed.data.email,
      subject,
      html,
      text,
    });

    if (error) {
      console.error('Resend send error:', error.message);
      sendOutcome(
        req,
        res,
        502,
        false,
        'Errore durante l\'invio dell\'email. Riprova tra qualche minuto.',
        backHref
      );
      return;
    }

    sendOutcome(
      req,
      res,
      200,
      true,
      parsed.data.formType === 'partner'
        ? 'Richiesta inviata con successo! Ti contatteremo al più presto.'
        : 'Messaggio inviato con successo! Ti risponderemo al più presto.',
      backHref
    );
  } catch (err) {
    console.error('Unexpected contact handler error:', err instanceof Error ? err.message : 'unknown');
    sendOutcome(
      req,
      res,
      500,
      false,
      'Si è verificato un errore interno. Riprova più tardi.',
      backHref
    );
  }
}
