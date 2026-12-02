import puppeteer from 'puppeteer';
import express from 'express';
import fs from 'fs';
import path from 'path';

const SITE_ORIGIN = 'https://www.hopstorm.it';
const DEFAULT_SHOP_API_URL =
  'https://script.google.com/macros/s/AKfycbzHKoq_1huCA_NFh2M5afDw2IbXISyNmZ-f6XJ4LCD2cVMimxucFRBODZSylpCC3IYz/exec';

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

async function fetchCatalogForBuild() {
  const baseUrl = (process.env.SHOP_API_URL || DEFAULT_SHOP_API_URL).trim();
  const fallback = {
    ok: true,
    products: [],
    settings: {
      spedizione_costo: 0,
      spedizione_gratis_da: 0,
      shop_aperto: true,
    },
  };
  if (!baseUrl) return fallback;

  const separator = baseUrl.includes('?') ? '&' : '?';
  const upstreamUrl = `${baseUrl}${separator}action=products`;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000);

  try {
    const res = await fetch(upstreamUrl, {
      method: 'GET',
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    clearTimeout(timeoutId);
    if (!res.ok) {
      console.warn(`[prerender] Catalogo HTTP ${res.status}, uso fallback vuoto.`);
      return fallback;
    }
    const data = await res.json();
    if (!data || !data.ok || !Array.isArray(data.products)) {
      console.warn('[prerender] Payload catalogo non valido, uso fallback vuoto.');
      return fallback;
    }
    const products = data.products.map((p) => {
      let desc = String(p.descrizione || '');
      desc = desc
        .replace(/Birra rossa ad alta fermentazione/gi, 'Birra rossa a bassa fermentazione, un equilibrio perfetto tra malto e luppolo. Morbida e avvolgente, con un profilo maltato elegante e una chiusura equilibrata.')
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
    return {
      ok: true,
      products,
      settings: data.settings || fallback.settings,
    };
  } catch (err) {
    clearTimeout(timeoutId);
    console.warn('[prerender] Impossibile recuperare il catalogo in fase di build:', err?.message || err);
    return fallback;
  }
}

function getPrerenderableProductIds(products) {
  const seen = new Set();
  const ids = [];
  for (const p of products) {
    if (!p || typeof p.id !== 'string' && typeof p.id !== 'number') continue;
    const rawId = String(p.id).trim();
    if (!rawId || p.attivo === false) continue;
    if (!/^[A-Za-z0-9_-]{1,80}$/.test(rawId)) continue;
    if (seen.has(rawId)) continue;
    seen.add(rawId);
    ids.push(rawId);
  }
  return ids;
}

function buildSitemapXml(productIds) {
  const lastmod = new Date().toISOString().slice(0, 10);
  const urls = [
    { loc: `${SITE_ORIGIN}/`, changefreq: 'weekly', priority: '1.0' },
    { loc: `${SITE_ORIGIN}/shop`, changefreq: 'daily', priority: '0.9' },
    ...productIds.map((id) => ({
      loc: `${SITE_ORIGIN}/shop/${encodeURIComponent(id)}`,
      changefreq: 'weekly',
      priority: '0.8',
    })),
    { loc: `${SITE_ORIGIN}/privacy`, changefreq: 'monthly', priority: '0.5' },
    { loc: `${SITE_ORIGIN}/cookie`, changefreq: 'monthly', priority: '0.5' },
    { loc: `${SITE_ORIGIN}/termini`, changefreq: 'monthly', priority: '0.5' },
    { loc: `${SITE_ORIGIN}/vendita`, changefreq: 'monthly', priority: '0.5' },
  ];

  const entries = urls
    .map(
      (u) => `  <url>
    <loc>${escapeXml(u.loc)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>
`;
}

function writeSitemaps(productIds) {
  const xml = buildSitemapXml(productIds);
  const distSitemap = path.join('dist', 'sitemap.xml');
  const publicSitemap = path.join('public', 'sitemap.xml');
  fs.mkdirSync(path.dirname(distSitemap), { recursive: true });
  fs.writeFileSync(distSitemap, xml, 'utf8');
  if (fs.existsSync('public')) {
    fs.writeFileSync(publicSitemap, xml, 'utf8');
  }
  console.log(`[prerender] sitemap.xml aggiornato (${productIds.length} prodotti, ${productIds.length + 6} URL).`);
}

function copyFallback(routes) {
  const indexPath = path.join('dist', 'index.html');
  if (!fs.existsSync(indexPath)) {
    console.warn('[prerender] dist/index.html non trovato.');
    return;
  }
  for (const route of routes) {
    if (route.file === 'index.html') continue;
    const targetFile = path.join('dist', route.file);
    fs.mkdirSync(path.dirname(targetFile), { recursive: true });
    fs.copyFileSync(indexPath, targetFile);
    console.log(`[prerender] Fallback: dist/index.html copiato in ${targetFile}`);
  }
}

async function run() {
  const catalogPayload = await fetchCatalogForBuild();
  const productIds = getPrerenderableProductIds(catalogPayload.products);
  writeSitemaps(productIds);

  const routes = [
    { path: '/', file: 'index.html', requireJsonLd: true },
    { path: '/shop', file: 'shop/index.html', requireJsonLd: true },
    ...productIds.map((id) => ({
      path: `/shop/${encodeURIComponent(id)}`,
      file: path.join('shop', id, 'index.html'),
      requireJsonLd: true,
    })),
    { path: '/carrello', file: 'carrello/index.html', requireJsonLd: true },
    { path: '/checkout', file: 'checkout/index.html', requireJsonLd: false },
    { path: '/ordine-confermato', file: 'ordine-confermato/index.html', requireJsonLd: false },
    { path: '/privacy', file: 'privacy/index.html', requireJsonLd: true },
    { path: '/cookie', file: 'cookie/index.html', requireJsonLd: true },
    { path: '/termini', file: 'termini/index.html', requireJsonLd: true },
    { path: '/vendita', file: 'vendita/index.html', requireJsonLd: true },
    { path: '/404', file: '404.html', requireJsonLd: false },
  ];

  const app = express();
  app.get('/api/products', (_req, res) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.json(catalogPayload);
  });
  app.use(express.static('dist'));
  app.get('*', (_req, res) => {
    res.sendFile(path.resolve('dist', 'index.html'));
  });

  const server = app.listen(0, '127.0.0.1', async () => {
    const addr = server.address();
    const port = typeof addr === 'object' && addr ? addr.port : 4000;
    const baseUrl = `http://127.0.0.1:${port}`;
    console.log(`[prerender] Server avviato su ${baseUrl} (${routes.length} rotte)...`);

    let browser = null;
    try {
      browser = await puppeteer.launch({
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox'],
      });
    } catch (err) {
      console.warn('[prerender] puppeteer.launch fallito:', err.message);
      copyFallback(routes);
      server.close(() => process.exit(0));
      setTimeout(() => process.exit(0), 1000).unref();
      return;
    }

    try {
      for (const route of routes) {
        const page = await browser.newPage();
        await page.setRequestInterception(true);
        page.on('request', (req) => {
          const url = req.url();
          if (
            url.startsWith(baseUrl) ||
            url.startsWith('data:') ||
            url.startsWith('blob:')
          ) {
            req.continue();
            return;
          }
          // Block third-party scripts/images/fonts during static HTML snapshot
          req.abort();
        });

        await page.evaluateOnNewDocument(() => {
          const now = Date.now();
          localStorage.setItem('hopstorm_age_verified', 'true');
          localStorage.setItem('hopstorm_shop_age_gate', 'yes');
          localStorage.setItem(
            'hopstorm_cookie_consent',
            JSON.stringify({
              necessary: true,
              analytics: false,
              marketing: false,
              timestamp: now,
              expiry: now + 180 * 24 * 60 * 60 * 1000,
              version: '2.0',
            })
          );
        });

        await page.goto(`${baseUrl}${route.path}`, { waitUntil: 'networkidle0' });
        await page
          .waitForFunction(
            (requireLd) => {
              const hasH1 = Boolean(document.querySelector('main h1'));
              const busy = Boolean(document.querySelector('[aria-busy="true"]'));
              const hasLd = !requireLd || Boolean(document.querySelector('script[type="application/ld+json"]'));
              return hasH1 && !busy && hasLd;
            },
            { timeout: 12000 },
            route.requireJsonLd
          )
          .catch(() => {});

        // Allow React useEffect SEO metadata & JSON-LD mutations to settle
        await new Promise((r) => setTimeout(r, 80));

        const html = await page.content();
        const outPath = path.join('dist', route.file);
        fs.mkdirSync(path.dirname(outPath), { recursive: true });
        fs.writeFileSync(outPath, html, 'utf8');
        await page.close();
        console.log(`Prerendered ${route.path} -> ${route.file}`);
      }
      console.log('Prerendering completato con successo.');
    } catch (err) {
      console.warn('[prerender] Errore durante il prerendering, esecuzione fallback:', err.message);
      copyFallback(routes);
    } finally {
      if (browser) {
        try {
          await browser.close();
        } catch {
          // ignore
        }
      }
      server.close(() => process.exit(0));
      setTimeout(() => process.exit(0), 1000).unref();
    }
  });
}

run();
