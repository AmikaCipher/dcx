import type { SanityImageSource } from '@sanity/image-url/lib/types/types';
import type { Dictionary } from '../types/dictionary';
import { urlForImage } from './sanity/image';

const DEFAULT_LOGO = '/logo.png';
const DEFAULT_FAVICON = '/favicon.svg';

type BrandWithAssets = Dictionary['brand'] & {
  logo?: SanityImageSource;
  favicon?: SanityImageSource;
  logoSrc?: string;
  faviconSrc?: string;
};

/**
 * When brand fields exist in Sanity (including null / cleared), use CMS values.
 * Used with an empty dictionary base so cleared fields are not filled from en.json.
 */
export function applyBrandFromCms(
  dict: Dictionary,
  cmsBrand: Record<string, unknown> | undefined,
): Dictionary {
  if (!cmsBrand || typeof cmsBrand !== 'object') return dict;

  const brand = { ...dict.brand };
  for (const key of ['short', 'full', 'logoAlt'] as const) {
    if (key in cmsBrand) {
      const v = cmsBrand[key];
      brand[key] = typeof v === 'string' ? v.trim() : '';
    }
  }

  return { ...dict, brand };
}

/** Resolve CMS logo image → CDN URL; keep static fallback from locale JSON. */
export function resolveBrandLogo(dict: Dictionary): Dictionary {
  const brand = dict.brand as BrandWithAssets;
  const fromCms = urlForImage(brand.logo, { width: 160, height: 160, fit: 'max' });
  const logoSrc = fromCms ?? brand.logoSrc ?? DEFAULT_LOGO;
  const faviconFromCms = urlForImage(brand.favicon, { width: 48, height: 48, fit: 'max' });
  const faviconSrc =
    faviconFromCms ?? (brand.faviconSrc?.trim() || logoSrc || DEFAULT_FAVICON);
  const { logo: _logo, favicon: _favicon, ...rest } = brand;

  return {
    ...dict,
    brand: { ...rest, logoSrc, faviconSrc },
  };
}

export function getBrandLogoSrc(dict: Dictionary): string {
  const brand = dict.brand as BrandWithAssets;
  return brand.logoSrc ?? DEFAULT_LOGO;
}

export function getBrandFaviconSrc(dict: Dictionary): string {
  const brand = dict.brand as BrandWithAssets;
  return brand.faviconSrc ?? brand.logoSrc ?? DEFAULT_FAVICON;
}
