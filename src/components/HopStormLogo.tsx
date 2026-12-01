import { cloudinarySrcSet, cloudinaryUrl } from '../utils/cloudinary';

const HOPSTORM_LOGO_URL =
  'https://res.cloudinary.com/dcbomk6i8/image/upload/v1775557006/foto/hopstorm_logo_bianco_trasparente_l3ftm9.png';

interface HopStormLogoProps {
  className?: string;
  label?: string;
  decorative?: boolean;
  priority?: boolean;
}

/**
 * Official transparent white Hop Storm logo delivered via Cloudinary with
 * responsive srcset, intrinsic 9:5 dimensions (1800x1000 source) and f_auto,q_auto.
 */
export default function HopStormLogo({
  className = 'h-[90px] md:h-[112px] w-auto',
  label = 'Hop Storm — birrificio artigianale a Roma',
  decorative = false,
  priority = false,
}: HopStormLogoProps) {
  return (
    <img
      src={cloudinaryUrl(HOPSTORM_LOGO_URL, { width: 448 })}
      srcSet={cloudinarySrcSet(HOPSTORM_LOGO_URL, [224, 320, 448, 640])}
      sizes="(max-width: 1023px) 160px, 240px"
      alt={decorative ? '' : label}
      aria-hidden={decorative ? true : undefined}
      width={180}
      height={100}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={priority ? 'high' : undefined}
      className={`object-contain select-none ${className}`}
    />
  );
}
