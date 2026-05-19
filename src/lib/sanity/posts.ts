import type { Lang } from '../../i18n/ui';
import type { InsightCategory } from '../../types/content';
import type { SanityBlogPost } from '../../types/sanity';
import { sanityFetch } from './client';
import {
  blogPostBySlugPreviewQuery,
  blogPostBySlugQuery,
  blogPostsFilteredQuery,
} from './queries';
import { urlForImage } from './image';

export interface FetchPostsOptions {
  category?: InsightCategory;
  locale?: Lang;
  limit?: number;
  preview?: boolean;
}

const previewListQuery = `
  *[_type == "blogPost" && defined(slug.current)
    && ($kind == null || category->kind == $kind)
    && ($locale == null || locale == $locale)
  ] | order(publishedAt desc) [0...$limit] {
    _id,
    _updatedAt,
    title,
    "slug": slug.current,
    excerpt,
    locale,
    publishedAt,
    mainImage {
      asset->{ _id, url, metadata { dimensions, lqip } },
      alt
    },
    category->{ _id, kind, "slug": slug.current, title { en, th } },
    author->{ _id, name, "slug": slug.current, role, image { asset->{ _id, url }, alt } }
  }
`;

export async function getAllBlogPosts(options: FetchPostsOptions = {}): Promise<SanityBlogPost[]> {
  const { category, locale, limit = 100, preview = false } = options;

  const query = preview ? previewListQuery : blogPostsFilteredQuery;
  const params = {
    kind: category ?? null,
    locale: locale ?? null,
    limit,
  };

  return sanityFetch<SanityBlogPost[]>(query, params, { preview });
}

export async function getBlogPostBySlug(
  slug: string,
  locale: Lang,
  kind: InsightCategory,
  preview = false,
): Promise<SanityBlogPost | null> {
  const query = preview ? blogPostBySlugPreviewQuery : blogPostBySlugQuery;
  return sanityFetch<SanityBlogPost | null>(query, { slug, locale, kind }, { preview });
}

export function mapPostToListItem(post: SanityBlogPost) {
  return {
    slug: post.slug,
    title: post.title,
    excerpt: post.excerpt,
    date: new Date(post.publishedAt),
    category: (post.category?.kind ?? 'articles') as InsightCategory,
    locale: post.locale,
    image: urlForImage(post.mainImage, { width: 640, height: 360, fit: 'crop' }),
    author: post.author?.name,
  };
}

export function resolvePostSeo(post: SanityBlogPost, siteUrl: string) {
  const og = post.openGraph;
  const seo = post.seo;
  const title = seo?.metaTitle ?? og?.ogTitle ?? post.title;
  const description = seo?.metaDescription ?? og?.ogDescription ?? post.excerpt;
  const image =
    urlForImage(og?.ogImage, { width: 1200, height: 630, fit: 'crop' }) ??
    urlForImage(seo?.metaImage, { width: 1200, height: 630, fit: 'crop' }) ??
    urlForImage(post.mainImage, { width: 1200, height: 630, fit: 'crop' });

  const kind = post.category?.kind ?? 'articles';
  const path = `/insights/${kind}/${post.slug}`;

  return {
    title: `${title} | DCX System`,
    description,
    image,
    canonical: seo?.canonicalUrl ?? new URL(path, siteUrl).href,
    noindex: seo?.noIndex ?? false,
    type: (og?.ogType ?? 'article') as 'website' | 'article',
  };
}
