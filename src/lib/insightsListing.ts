import en from '../i18n/locales/en.json';
import th from '../i18n/locales/th.json';
import type { Lang } from '../i18n/ui';
import type { InsightCategory } from '../types/content';
import type { Dictionary } from '../types/dictionary';
import { getInsights, type PostListItem } from './cms';

const listingByLang: Record<Lang, InsightsListingLabels> = {
  en: en.insights.listing,
  th: (th as typeof en).insights.listing ?? en.insights.listing,
};

export const INSIGHTS_POSTS_PER_PAGE = 9;

export interface InsightsSearchItem {
  title: string;
  excerpt: string;
  href: string;
  date: string;
  category: string;
  image?: string;
}

export interface InsightsListingLabels {
  searchLabel: string;
  searchPlaceholder: string;
  noResults: string;
  clearSearch: string;
  showing: string;
  pagination: string;
  previous: string;
  next: string;
  pageOf: string;
  readMore: string;
}

export interface InsightsListingData {
  posts: PostListItem[];
  page: number;
  totalPages: number;
  total: number;
  basePath: string;
  from: number;
  to: number;
  perPage: number;
  searchIndex: InsightsSearchItem[];
}

export function listingBasePath(category?: InsightCategory): string {
  if (category === 'news') return '/insights/news';
  if (category === 'articles') return '/insights/articles';
  return '/insights';
}

export function listingPageHref(basePath: string, page: number): string {
  if (page <= 1) return basePath;
  return `${basePath}/page/${page}`;
}

export async function loadInsightsListing(options: {
  category?: InsightCategory;
  page: number;
  locale?: Lang;
}): Promise<InsightsListingData> {
  const locale = options.locale ?? 'en';
  const allPosts = await getInsights({ category: options.category, locale });
  const total = allPosts.length;
  const totalPages = Math.max(1, Math.ceil(total / INSIGHTS_POSTS_PER_PAGE));
  const page = Math.min(Math.max(1, options.page), totalPages);
  const offset = (page - 1) * INSIGHTS_POSTS_PER_PAGE;
  const posts = allPosts.slice(offset, offset + INSIGHTS_POSTS_PER_PAGE);
  const basePath = listingBasePath(options.category);

  return {
    posts,
    page,
    totalPages,
    total,
    basePath,
    from: total === 0 ? 0 : offset + 1,
    to: Math.min(offset + INSIGHTS_POSTS_PER_PAGE, total),
    perPage: INSIGHTS_POSTS_PER_PAGE,
    searchIndex: allPosts.map((p) => ({
      title: p.title,
      excerpt: p.excerpt,
      href: p.href,
      date: p.date.toISOString(),
      category: p.category,
      image: p.image,
    })),
  };
}

export async function buildInsightsListingPaths(category?: InsightCategory) {
  const { totalPages } = await loadInsightsListing({ category, page: 1 });
  if (totalPages <= 1) return [];
  return Array.from({ length: totalPages - 1 }, (_, i) => ({
    params: { page: String(i + 2) },
  }));
}

export function formatListingLabel(
  template: string,
  vars: Record<string, string | number>,
): string {
  return template.replace(/\{(\w+)\}/g, (_, key) => String(vars[key] ?? ''));
}

/** CMS may omit listing copy (Sanity empty base); fill gaps from locale JSON. */
export function resolveInsightsListingLabels(
  dict: Dictionary,
  lang: Lang = 'en',
): InsightsListingLabels {
  const fallback = listingByLang[lang] ?? listingByLang.en;
  const fromDict = dict.insights.listing;
  const keys = Object.keys(fallback) as (keyof InsightsListingLabels)[];
  const out = { ...fallback };
  for (const key of keys) {
    const value = fromDict[key];
    if (typeof value === 'string' && value.trim() !== '') {
      out[key] = value;
    }
  }
  return out;
}
