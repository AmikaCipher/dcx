import type { Lang } from '../i18n/ui';
import type { InsightCategory } from './content';

export interface PostAuthor {
  name: string;
  role?: string;
  image?: string;
  imageAlt?: string;
}

export interface ResolvedPostSeo {
  title: string;
  description: string;
  image?: string;
  canonical: string;
  noindex: boolean;
  ogType: 'article' | 'website';
}

export interface PostDetail {
  slug: string;
  title: string;
  excerpt: string;
  date: Date;
  updatedAt?: Date;
  category: InsightCategory;
  locale: Lang;
  categoryLabel?: string;
  image?: string;
  imageAlt?: string;
  author?: PostAuthor;
  bodyHtml?: string;
  readingMinutes: number;
  seo: ResolvedPostSeo;
}
