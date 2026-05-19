export type InsightTabId = 'all' | 'news' | 'articles';

export interface InsightTabConfig {
  id: InsightTabId;
  label: string;
  href: string;
  show: boolean;
  /** Intro under H1 on this tab’s listing page (/insights/news, etc.) */
  description?: string;
  metaTitle?: string;
  metaDescription?: string;
}
