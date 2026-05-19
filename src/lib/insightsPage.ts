import type { Lang } from '../i18n/ui';
import type { Dictionary } from '../types/dictionary';
import type { InsightTabConfig, InsightTabId } from '../types/insightTab';
import { resolveNavHref } from './nav';

export interface InsightTabLink {
  id: InsightTabId;
  label: string;
  href: string;
}

const DEFAULT_TABS: InsightTabConfig[] = [
  { id: 'all', label: 'All Insights', href: '/insights', show: true },
  {
    id: 'news',
    label: 'News',
    href: '/insights/news',
    show: true,
    description: 'Company news, product updates, and announcements from DCX System.',
    metaTitle: 'News | DCX System',
    metaDescription:
      'Latest news and announcements from DCX System on AI, CRM, and growth infrastructure.',
  },
  {
    id: 'articles',
    label: 'Articles',
    href: '/insights/articles',
    show: true,
    description:
      'In-depth guides and practical thinking on AI, CRM, customer data, and growth systems.',
    metaTitle: 'Articles | DCX System',
    metaDescription:
      'Long-form articles on AI-driven customer data, CRM, automation, and intelligent growth.',
  },
];

export function getInsightTabs(dict: Dictionary): InsightTabConfig[] {
  if (dict.insights.tabs?.length) {
    return dict.insights.tabs;
  }
  return DEFAULT_TABS;
}

function getTabConfig(dict: Dictionary, activeTab: InsightTabId): InsightTabConfig | undefined {
  return getInsightTabs(dict).find((t) => t.id === activeTab);
}

export function buildInsightTabLinks(dict: Dictionary, lang: Lang): InsightTabLink[] {
  return getInsightTabs(dict)
    .filter((tab) => tab.show === true)
    .map((tab) => ({
      id: tab.id,
      label: tab.label,
      href: resolveNavHref(tab.href, lang),
    }));
}

export function getInsightsPageTitle(dict: Dictionary, activeTab: InsightTabId): string {
  if (activeTab === 'all') {
    return dict.insights.title;
  }
  const tab = getTabConfig(dict, activeTab);
  return tab?.label ?? dict.insights.title;
}

export function getInsightsPageIntro(dict: Dictionary, activeTab: InsightTabId): string {
  const fallback = dict.insights.description ?? dict.meta.insightsDescription ?? '';

  if (activeTab === 'all') {
    return fallback;
  }

  const tab = getTabConfig(dict, activeTab);
  return tab?.description?.trim() || fallback;
}

export function getInsightsSeoTitle(dict: Dictionary, activeTab: InsightTabId): string {
  if (activeTab === 'all') {
    return dict.meta.insightsTitle;
  }
  const tab = getTabConfig(dict, activeTab);
  return tab?.metaTitle?.trim() || getInsightsPageTitle(dict, activeTab);
}

export function getInsightsSeoDescription(dict: Dictionary, activeTab: InsightTabId): string {
  const fallback = dict.meta.insightsDescription ?? dict.insights.description ?? '';

  if (activeTab === 'all') {
    return fallback;
  }

  const tab = getTabConfig(dict, activeTab);
  return tab?.metaDescription?.trim() || tab?.description?.trim() || fallback;
}
