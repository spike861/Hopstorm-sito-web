export interface SeoMetaOptions {
  title: string;
  description: string;
  canonical?: string;
  robots?: string;
  ogType?: 'website' | 'product' | 'article';
  ogImage?: string;
  ogImageAlt?: string;
}

export const DEFAULT_OG_IMAGE =
  'https://res.cloudinary.com/dcbomk6i8/image/upload/c_fill,w_1200,h_630,f_auto,q_auto:good/hf_0073_sxijow.jpg';

function upsertMetaTag(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function truncateSeoDescription(raw: string, maxLen = 158): string {
  const normalized = raw.replace(/\s+/g, ' ').trim();
  if (normalized.length <= maxLen) return normalized;
  return `${normalized.slice(0, maxLen - 1).trimEnd()}…`;
}

export function applySeoMeta({
  title,
  description,
  canonical,
  robots = 'index, follow',
  ogType = 'website',
  ogImage = DEFAULT_OG_IMAGE,
  ogImageAlt = 'Hop Storm — Birrificio Artigianale Indipendente a Roma',
}: SeoMetaOptions) {
  if (typeof document === 'undefined') return;

  const cleanDesc = truncateSeoDescription(description);
  document.title = title;

  upsertMetaTag('name', 'description', cleanDesc);
  upsertMetaTag('name', 'robots', robots);

  let linkCan = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (canonical) {
    if (!linkCan) {
      linkCan = document.createElement('link');
      linkCan.setAttribute('rel', 'canonical');
      document.head.appendChild(linkCan);
    }
    linkCan.setAttribute('href', canonical);
  } else if (linkCan) {
    linkCan.remove();
  }

  upsertMetaTag('property', 'og:type', ogType);
  upsertMetaTag('property', 'og:title', title);
  upsertMetaTag('property', 'og:description', cleanDesc);
  if (canonical) {
    upsertMetaTag('property', 'og:url', canonical);
  } else {
    const safeOrigin =
      window.location.hostname === '127.0.0.1' || window.location.hostname === 'localhost'
        ? 'https://www.hopstorm.it'
        : window.location.origin;
    upsertMetaTag('property', 'og:url', `${safeOrigin}${window.location.pathname}`);
  }
  upsertMetaTag('property', 'og:image', ogImage || DEFAULT_OG_IMAGE);
  upsertMetaTag('property', 'og:image:alt', ogImageAlt);

  upsertMetaTag('name', 'twitter:card', 'summary_large_image');
  upsertMetaTag('name', 'twitter:title', title);
  upsertMetaTag('name', 'twitter:description', cleanDesc);
  upsertMetaTag('name', 'twitter:image', ogImage || DEFAULT_OG_IMAGE);
}
