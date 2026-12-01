const CLOUDINARY_HOST = 'res.cloudinary.com';
const DEFAULT_CLOUD_BASE = 'https://res.cloudinary.com/dcbomk6i8/image/upload';

export interface CloudinaryTransformOptions {
  width: number;
  height?: number;
  crop?: 'limit' | 'scale' | 'fill';
  quality?: 'auto' | 'auto:good' | 'auto:eco' | 'auto:best';
}

function isTransformSegment(segment: string): boolean {
  if (!segment) return false;
  // Matches typical Cloudinary transformation parameters like f_auto, q_auto, w_800, c_fill, etc.
  return /^(?:[a-z]{1,3}_[^,/]+)(?:,[a-z]{1,3}_[^,/]+)*$/i.test(segment);
}

/**
 * Normalizes any Cloudinary URL or relative public ID so that it always
 * includes `f_auto,q_auto` and an explicit width constraint matching its rendered size.
 * Non-Cloudinary URLs (or unsafe protocols) are returned as-is or filtered elsewhere.
 */
export function cloudinaryUrl(
  urlOrPath: string,
  options: CloudinaryTransformOptions
): string {
  const raw = typeof urlOrPath === 'string' ? urlOrPath.trim() : '';
  if (!raw) return '';

  const width = Math.max(32, Math.min(3840, Math.round(options.width)));
  const crop = options.crop || 'limit';
  const quality = options.quality || 'auto';

  const parts = [`f_auto`, `q_${quality}`, `c_${crop}`, `w_${width}`];
  if (options.height && Number.isFinite(options.height) && options.height > 0) {
    parts.push(`h_${Math.round(options.height)}`);
  }
  const transform = parts.join(',');

  // Support relative public IDs such as "foto/luppoleto_mbz6xy.jpg" or "hf_0073_sxijow.jpg"
  if (!/^https?:\/\//i.test(raw)) {
    if (raw.startsWith('/') || raw.includes('..')) {
      return raw;
    }
    return `${DEFAULT_CLOUD_BASE}/${transform}/${raw.replace(/^\/+/, '')}`;
  }

  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:' || parsed.hostname.toLowerCase() !== CLOUDINARY_HOST) {
      return raw;
    }

    const uploadMarker = '/image/upload/';
    const idx = parsed.pathname.indexOf(uploadMarker);
    if (idx === -1) {
      return raw;
    }

    const prefix = parsed.pathname.slice(0, idx + uploadMarker.length);
    const remainder = parsed.pathname.slice(idx + uploadMarker.length);
    const segments = remainder.split('/').filter(Boolean);

    // Preserve version segment (e.g., v1775557008) while stripping any prior transform segments
    const assetSegments: string[] = [];
    for (let i = 0; i < segments.length; i++) {
      const seg = segments[i];
      if (assetSegments.length === 0 && isTransformSegment(seg)) {
        continue;
      }
      assetSegments.push(seg);
    }

    if (assetSegments.length === 0) {
      return raw;
    }

    // Place version segment after transform if present, which is canonical in Cloudinary URLs
    const rebuilt = `${parsed.origin}${prefix}${transform}/${assetSegments.join('/')}${parsed.search}`;
    return rebuilt;
  } catch {
    return raw;
  }
}

export function cloudinarySrcSet(
  urlOrPath: string,
  widths: number[],
  options: Omit<CloudinaryTransformOptions, 'width'> = {}
): string {
  const uniqueSorted = Array.from(
    new Set(widths.map((w) => Math.max(32, Math.min(3840, Math.round(w)))))
  ).sort((a, b) => a - b);

  return uniqueSorted
    .map((w) => `${cloudinaryUrl(urlOrPath, { ...options, width: w })} ${w}w`)
    .join(', ');
}

export function isCloudinaryUrl(url: string | undefined | null): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'https:' && parsed.hostname.toLowerCase() === CLOUDINARY_HOST;
  } catch {
    return false;
  }
}
