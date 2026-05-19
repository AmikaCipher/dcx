import imageUrlBuilder from '@sanity/image-url';
import type { SanityImageSource } from '@sanity/image-url/lib/types/types';
import { sanityConfig, isSanityConfigured } from './config';

const builder = isSanityConfigured
  ? imageUrlBuilder({
      projectId: sanityConfig.projectId,
      dataset: sanityConfig.dataset,
    })
  : null;

export interface SanityImageOptions {
  width?: number;
  height?: number;
  quality?: number;
  fit?: 'clip' | 'crop' | 'fill' | 'fillmax' | 'max' | 'scale' | 'min';
  format?: 'webp' | 'jpg' | 'png' | 'auto';
  /** Device pixel ratio */
  dpr?: 1 | 2 | 3;
}

/**
 * Optimized Sanity CDN URL — auto format, responsive width.
 * @see https://www.sanity.io/docs/image-url
 */
export function urlForImage(
  source: SanityImageSource | null | undefined,
  options: SanityImageOptions = {},
): string | undefined {
  if (!source || !builder) return undefined;

  const { width = 1200, height, quality = 80, fit = 'max', format = 'auto', dpr } = options;

  let img = builder.image(source).auto('format').quality(quality).fit(fit).width(width);

  if (height) img = img.height(height);
  if (format !== 'auto') img = img.format(format);
  if (dpr) img = img.dpr(dpr);

  return img.url();
}

/** Srcset for responsive images (card thumbnails, hero) */
export function srcSetForImage(
  source: SanityImageSource | null | undefined,
  widths: number[] = [400, 640, 960, 1200],
  options: Omit<SanityImageOptions, 'width'> = {},
): string | undefined {
  if (!source || !builder) return undefined;

  return widths
    .map((w) => {
      const url = urlForImage(source, { ...options, width: w });
      return url ? `${url} ${w}w` : null;
    })
    .filter(Boolean)
    .join(', ');
}
