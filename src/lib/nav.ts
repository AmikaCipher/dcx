import type { Lang } from '../i18n/ui';
import { useTranslatedPath } from '../i18n/ui';
import type { Dictionary } from '../types/dictionary';
import type { NavLink } from '../types/blocks';

/** Resolve CMS href for header/footer links */
export function resolveNavHref(href: string, lang: Lang): string {
  const t = useTranslatedPath(lang);
  if (href.startsWith('http://') || href.startsWith('https://') || href.startsWith('mailto:')) {
    return href;
  }
  if (href.startsWith('#')) {
    return t(`/${href}`);
  }
  return t(href.startsWith('/') ? href : `/${href}`);
}

export function buildNavLinks(dict: Dictionary, lang: Lang): NavLink[] {
  if (!dict.navLinks?.length) return [];

  return dict.navLinks
    .filter((link) => link.label?.trim() && link.href?.trim())
    .map((link) => ({
      label: link.label.trim(),
      href: resolveNavHref(link.href, lang),
    }));
}

/** Label for Insights in breadcrumbs */
export function getInsightsNavLabel(dict: Dictionary): string {
  const insights =
    dict.navLinks?.find((l) => l.href.includes('insights')) ??
    dict.navLinks?.[2];
  return insights?.label?.trim() ?? 'Insights';
}
