/**
 * Unified content layer — local Content Collections or Sanity CMS.
 */
import { getCollection, getEntry, render } from 'astro:content';
import type { CollectionEntry } from 'astro:content';
import { getAllBlogPosts, getBlogPostBySlug as getSanityPost, mapPostToListItem, resolvePostSeo } from './sanity/posts';
import { sanityFetch } from './sanity/client';
import { allBlogPostPathsQuery } from './sanity/queries';
import { urlForImage } from './sanity/image';
import { portableTextToHtml } from './sanity/portableText';
import { estimateReadingMinutes } from './readingTime';
import { isSanityConfigured } from './sanity/config';
import { postPath, postUrl, type PostRouteParams } from './paths';
import type { PostDetail, PostAuthor, ResolvedPostSeo } from '../types/post';
import type { InsightCategory } from '../types/content';
import type { Lang } from '../i18n/ui';
import type { SanityBlogPost } from '../types/sanity';

export interface PostListItem {
  slug: string;
  title: string;
  excerpt: string;
  date: Date;
  category: InsightCategory;
  locale: Lang;
  image?: string;
  author?: string;
  href: string;
}

function useSanity(): boolean {
  return import.meta.env.PUBLIC_CMS_PROVIDER === 'sanity' && isSanityConfigured;
}

const site = () => import.meta.env.PUBLIC_SITE_URL ?? 'https://dcxsystem.com';

export function listItemHref(lang: Lang, category: InsightCategory, slug: string): string {
  return postPath(lang, category, slug);
}

export async function getPostPaths(): Promise<PostRouteParams[]> {
  if (useSanity()) {
    const rows = await sanityFetch<{ slug: string; category: InsightCategory; locale: Lang }[]>(
      allBlogPostPathsQuery,
    );
    return rows
      .filter((r) => r.slug && r.category && r.locale === 'en')
      .map((r) => ({ slug: r.slug, category: r.category, locale: 'en' as Lang }));
  }

  const collection = await getCollection('insights', ({ data }) => !data.draft);
  return collection.map((entry) => ({
    slug: entry.id,
    category: entry.data.category,
    locale: entry.data.locale,
  }));
}

function sanityToDetail(post: SanityBlogPost): PostDetail {
  const base = site();
  const seoResolved = resolvePostSeo(post, base);
  const category = (post.category?.kind ?? 'articles') as InsightCategory;
  const lang = post.locale;

  const author: PostAuthor | undefined = post.author
    ? {
        name: post.author.name,
        role: post.author.role,
        image: urlForImage(post.author.image, { width: 96, height: 96, fit: 'crop' }),
        imageAlt: post.author.image?.alt,
      }
    : undefined;

  const categoryLabel = post.category?.title?.en;

  const bodyHtml = portableTextToHtml(post.body);

  return {
    slug: post.slug,
    title: post.title,
    excerpt: post.excerpt,
    date: new Date(post.publishedAt),
    updatedAt: new Date(post._updatedAt),
    category,
    locale: lang,
    categoryLabel: categoryLabel ?? (category === 'news' ? 'News' : 'Articles'),
    image: urlForImage(post.mainImage, { width: 1400, height: 788, fit: 'crop' }),
    imageAlt: post.mainImage?.alt,
    author,
    bodyHtml,
    readingMinutes: estimateReadingMinutes(post.excerpt, bodyHtml),
    seo: {
      title: seoResolved.title,
      description: seoResolved.description,
      image: seoResolved.image,
      canonical: seoResolved.canonical,
      noindex: seoResolved.noindex,
      ogType: seoResolved.type,
    },
  };
}

function markdownSeo(
  entry: CollectionEntry<'insights'>,
  canonical: string,
): ResolvedPostSeo {
  return {
    title: `${entry.data.title} | DCX System`,
    description: entry.data.excerpt,
    image: entry.data.image ? new URL(entry.data.image, site()).href : undefined,
    canonical,
    noindex: false,
    ogType: 'article',
  };
}

export async function getPostBySlug(
  slug: string,
  category: InsightCategory,
  locale: Lang,
): Promise<(PostDetail & { markdownBody?: boolean }) | null> {
  if (useSanity()) {
    const post = await getSanityPost(slug, locale, category, false);
    if (!post || (post.category?.kind ?? 'articles') !== category) return null;
    return sanityToDetail(post);
  }

  const entry = await getEntry('insights', slug);
  if (!entry || entry.data.draft) return null;
  if (entry.data.category !== category || entry.data.locale !== locale) return null;

  const canonical = postUrl(site(), locale, category, slug);

  return {
    slug: entry.id,
    title: entry.data.title,
    excerpt: entry.data.excerpt,
    date: entry.data.pubDate,
    category: entry.data.category,
    locale: entry.data.locale,
    categoryLabel: category === 'news' ? 'News' : 'Articles',
    image: entry.data.image,
    readingMinutes: estimateReadingMinutes(entry.data.excerpt, entry.body),
    seo: markdownSeo(entry, canonical),
    markdownBody: true,
  };
}

export async function getPostMarkdownRender(slug: string) {
  const entry = await getEntry('insights', slug);
  if (!entry) return null;
  return render(entry);
}

export async function getInsights(options?: {
  category?: InsightCategory;
  locale?: Lang;
  limit?: number;
  preview?: boolean;
}): Promise<PostListItem[]> {
  const { category, locale, limit, preview = false } = options ?? {};

  if (useSanity()) {
    const posts = await getAllBlogPosts({ category, locale, limit, preview });
    return posts.map((p) => {
      const item = mapPostToListItem(p);
      return { ...item, href: listItemHref(item.locale, item.category, item.slug) };
    });
  }

  const collection = await getCollection('insights', ({ data }) => {
    if (data.draft) return false;
    if (category && data.category !== category) return false;
    if (locale && data.locale !== locale) return false;
    return true;
  });

  const sorted = collection.sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf(),
  );

  const mapped: PostListItem[] = sorted.map((entry) => ({
    slug: entry.id,
    title: entry.data.title,
    excerpt: entry.data.excerpt,
    date: entry.data.pubDate,
    category: entry.data.category,
    locale: entry.data.locale,
    image: entry.data.image,
    href: listItemHref(entry.data.locale, entry.data.category, entry.id),
  }));

  return limit ? mapped.slice(0, limit) : mapped;
}

export async function getRelatedPosts(
  current: PostDetail,
  limit = 3,
): Promise<PostListItem[]> {
  const sameCategory = await getInsights({
    category: current.category,
    locale: current.locale,
    limit: 24,
  });

  let related = sameCategory.filter((p) => p.slug !== current.slug);

  if (related.length < limit) {
    const broader = await getInsights({ locale: current.locale, limit: 24 });
    const seen = new Set(related.map((p) => p.slug));
    seen.add(current.slug);
    for (const post of broader) {
      if (seen.has(post.slug)) continue;
      related.push(post);
      seen.add(post.slug);
      if (related.length >= limit) break;
    }
  }

  return related.slice(0, limit);
}
