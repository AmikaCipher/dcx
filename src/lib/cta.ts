import type { Lang } from '../i18n/ui';
import { resolveNavHref } from './nav';
import type { CtaConfig } from '../types/cta';
import type { ActionLink } from '../types/blocks';

/** Empty CTA — no label, hidden (Sanity mode; no en.json fallback). */
export const EMPTY_CTA: CtaConfig = { label: '', href: '', show: false };

/** Merge CMS CTA — show only when explicitly true in CMS; no JSON fallback when fallback omitted. */
export function mergeCta(
  cms: Partial<CtaConfig> | null | undefined,
  fallback: CtaConfig = EMPTY_CTA,
): CtaConfig {
  if (cms === undefined || cms === null) {
    return { label: '', href: '', show: false };
  }

  return {
    label: typeof cms.label === 'string' ? cms.label.trim() : '',
    href: typeof cms.href === 'string' ? cms.href.trim() : '',
    show: cms.show === true,
  };
}

export function resolveCta(cta: CtaConfig | undefined, lang: Lang): ActionLink | undefined {
  if (!cta?.show || !cta.label?.trim()) return undefined;
  return {
    label: cta.label,
    href: resolveNavHref(cta.href, lang),
  };
}
