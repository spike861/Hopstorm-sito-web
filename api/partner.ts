import type { IncomingMessage, ServerResponse } from 'node:http';

const DEFAULT_SHOP_API_URL =
  'https://script.google.com/macros/s/AKfycbzHKoq_1huCA_NFh2M5afDw2IbXISyNmZ-f6XJ4LCD2cVMimxucFRBODZSylpCC3IYz/exec';

interface ServerlessRequest extends IncomingMessage {
  method?: string;
}

interface ServerlessResponse extends ServerResponse {
  status?: (code: number) => ServerlessResponse;
  json?: (data: unknown) => void;
}

const CACHE_HEADER = 'public, s-maxage=300, stale-while-revalidate=600';

let memoryCache: { body: string; cachedAt: number } | null = null;
const MEMORY_TTL_MS = 300_000;

function sendJson(res: ServerlessResponse, statusCode: number, data: unknown, cacheable = false) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (cacheable) {
    res.setHeader('Cache-Control', CACHE_HEADER);
  } else {
    res.setHeader('Cache-Control', 'no-store');
  }
  if (typeof res.json === 'function') {
    res.json(data);
    return;
  }
  res.end(JSON.stringify(data));
}

export default async function handler(req: ServerlessRequest, res: ServerlessResponse) {
  if ((req.method || 'GET').toUpperCase() !== 'GET') {
    res.setHeader('Allow', 'GET');
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }

  const upstreamBase = (process.env.SHOP_API_URL || DEFAULT_SHOP_API_URL).trim();
  if (!upstreamBase) {
    return sendJson(res, 500, { ok: false, error: 'Shop upstream non configurato' });
  }

  const now = Date.now();
  if (memoryCache && now - memoryCache.cachedAt < MEMORY_TTL_MS) {
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', CACHE_HEADER);
    res.end(memoryCache.body);
    return;
  }

  const separator = upstreamBase.includes('?') ? '&' : '?';
  const upstreamUrl = `${upstreamBase}${separator}action=partner`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);

  try {
    const upstreamRes = await fetch(upstreamUrl, {
      method: 'GET',
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
      },
    });
    clearTimeout(timeoutId);

    if (!upstreamRes.ok) {
      if (memoryCache) {
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('Cache-Control', CACHE_HEADER);
        res.end(memoryCache.body);
        return;
      }
      return sendJson(res, 502, { ok: false, error: 'Partner momentaneamente non disponibili' });
    }

    const parsed = (await upstreamRes.json()) as {
      ok?: boolean;
      partners?: unknown[];
      error?: string;
    };

    if (!parsed || !parsed.ok || !Array.isArray(parsed.partners)) {
      return sendJson(res, 502, {
        ok: false,
        error: parsed?.error || 'Risposta non valida dal server partner',
      });
    }

    const safePayload = JSON.stringify({
      ok: true,
      partners: parsed.partners,
    });

    memoryCache = { body: safePayload, cachedAt: now };

    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', CACHE_HEADER);
    res.end(safePayload);
  } catch {
    clearTimeout(timeoutId);
    if (memoryCache) {
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Cache-Control', CACHE_HEADER);
      res.end(memoryCache.body);
      return;
    }
    return sendJson(res, 504, { ok: false, error: 'Timeout nel caricamento dei partner' });
  }
}
