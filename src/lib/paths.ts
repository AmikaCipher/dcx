import type { Lang } from '../i18n/ui';
import type { InsightCategory } from '../types/content';

const CATEGORIES: InsightCategory[] = ['news', 'articles'];

export function isInsightCategory(value: string): value is InsightCategory {
  return CATEGORIES.includes(value as InsightCategory);
}

/** Canonical post URL path (no origin). */
export function postPath(_lang: Lang, category: InsightCategory, slug: string): string {
  return `/insights/${category}/${slug}`;
}

export function postUrl(site: string, lang: Lang, category: InsightCategory, slug: string): string {
  return new URL(postPath(lang, category, slug), site).href;
}

export interface PostRouteParams {
  category: InsightCategory;
  slug: string;
  locale: Lang;
}
