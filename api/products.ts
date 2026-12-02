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

// Short in-memory micro-cache for Node server environments without Vercel edge cache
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
  const upstreamUrl = `${upstreamBase}${separator}action=products`;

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
      return sendJson(res, 502, { ok: false, error: 'Catalogo momentaneamente non disponibile' });
    }

    const parsed = (await upstreamRes.json()) as {
      ok?: boolean;
      products?: unknown[];
      settings?: Record<string, unknown>;
      error?: string;
    };

    if (!parsed || !parsed.ok || !Array.isArray(parsed.products)) {
      return sendJson(res, 502, {
        ok: false,
        error: parsed?.error || 'Risposta non valida dal catalogo',
      });
    }

    const normalizedProducts = parsed.products.map((p: any) => {
      if (!p || typeof p !== 'object') return p;
      let desc = String(p.descrizione || '');
      desc = desc
        .replace(
          /Birra rossa ad alta fermentazione/gi,
          'Birra rossa a bassa fermentazione, un equilibrio perfetto tra malto e luppolo. Morbida e avvolgente, con un profilo maltato elegante e una chiusura equilibrata.'
        )
        .replace(/\bRed\s+Ale\b/gi, 'Bock')
        .replace(/Tre stili\.\s+Dodici bottiglie/gi, 'Tre birre, ventiquattro bottiglie')
        .replace(/Tre birre[.,]\s+dodici bottiglie/gi, 'Tre birre, ventiquattro bottiglie');
      if (String(p.id) === '1007' || /24\s*bottiglie/i.test(String(p.nome || ''))) {
        desc = desc
          .replace(/da 12 bottiglie/gi, 'da 24 bottiglie')
          .replace(/dodici buoni motivi/gi, 'ventiquattro buoni motivi')
          .replace(/Totale:\s*12 bottiglie da 33 cl[^\n.]*/gi, 'Totale: 24 bottiglie da 33 cl – 7,92 litri di birra artigianale.');
      }
      return {
        ...p,
        stile: String(p.stile || '').replace(/\bRed\s+Ale\b/gi, 'Bock'),
        descrizione: desc,
        descrizione_breve: String(p.descrizione_breve || '')
          .replace(/Birra rossa ad alta fermentazione/gi, 'Birra rossa a bassa fermentazione')
          .replace(/\bRed\s+Ale\b/gi, 'Bock')
          .replace(/Tre stili\.\s+Dodici bottiglie/gi, 'Tre birre, ventiquattro bottiglie')
          .replace(/Tre birre[.,]\s+dodici bottiglie/gi, 'Tre birre, ventiquattro bottiglie'),
      };
    });

    // Never forward unexpected fields outside products & settings
    const safePayload = JSON.stringify({
      ok: true,
      products: normalizedProducts,
      settings: parsed.settings || {},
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
    return sendJson(res, 504, { ok: false, error: 'Timeout nel caricamento del catalogo' });
  }
}
