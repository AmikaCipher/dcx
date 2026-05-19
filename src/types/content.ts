export type Locale = 'en' | 'th';

export type InsightCategory = 'news' | 'articles';

export interface InsightPost {
  slug: string;
  title: string;
  excerpt: string;
  date: Date;
  category: InsightCategory;
  locale: Locale;
  image?: string;
  draft?: boolean;
}

export interface SanityImage {
  asset: { _ref: string };
  alt?: string;
}
