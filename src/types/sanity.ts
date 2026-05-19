import type { PortableTextBlock } from '@portabletext/types';

export interface SanityImageAsset {
  _id: string;
  url: string;
  metadata?: {
    dimensions?: { width: number; height: number; aspectRatio: number };
    lqip?: string;
  };
}

export interface SanityImage {
  asset?: SanityImageAsset | null;
  alt?: string;
  hotspot?: { x: number; y: number };
  crop?: { top: number; bottom: number; left: number; right: number };
}

export interface SanitySeo {
  metaTitle?: string;
  metaDescription?: string;
  metaImage?: SanityImage;
  canonicalUrl?: string;
  noIndex?: boolean;
}

export interface SanityOpenGraph {
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: SanityImage;
  ogType?: 'article' | 'website';
}

export interface SanityLocaleString {
  en?: string;
  th?: string;
}

export interface SanityAuthor {
  _id: string;
  name: string;
  slug: string;
  role?: string;
  bio?: string;
  image?: SanityImage;
}

export interface SanityCategory {
  _id: string;
  kind: 'news' | 'articles';
  slug: string;
  title: SanityLocaleString;
  description?: SanityLocaleString;
  seo?: SanitySeo;
  openGraph?: SanityOpenGraph;
}

export interface SanityBlogPost {
  _id: string;
  _updatedAt: string;
  title: string;
  slug: string;
  excerpt: string;
  locale: 'en' | 'th';
  publishedAt: string;
  body?: PortableTextBlock[];
  mainImage?: SanityImage;
  author?: SanityAuthor | null;
  category?: SanityCategory | null;
  seo?: SanitySeo;
  openGraph?: SanityOpenGraph;
}

/** @deprecated Use SanityBlogPost — kept for legacy `insight` type */
export interface SanityInsight {
  _id: string;
  _type: string;
  title: string;
  slug: { current: string };
  excerpt?: string;
  category: 'news' | 'articles';
  publishedAt: string;
  locale?: string;
  mainImage?: SanityImage;
}
