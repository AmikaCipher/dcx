import type { Lang } from '../../i18n/ui';
import type { Dictionary } from '../../types/dictionary';
import { applyBrandFromCms, resolveBrandLogo } from '../brandLogo';
import { EMPTY_CTA, mergeCta } from '../cta';
import { deepMerge } from '../deepMerge';
import { sanityFetch } from './client';
import { isSanityConfigured } from './config';

export interface SanityNavLink {
  label: string;
  href: string;
}

export type SiteContentPage = 'shared' | 'home' | 'insights';

export interface SanitySiteContentDoc {
  locale: Lang;
  page?: SiteContentPage;
  title?: string;
  navLinks?: SanityNavLink[];
  globalCopy?: Record<string, unknown>;
  homeCopy?: Record<string, unknown>;
  insightsCopy?: Record<string, unknown>;
  /** @deprecated single-document era */
  copy?: Partial<Dictionary>;
  navCta?: string;
  heroCta?: string;
  [key: string]: unknown;
}

const allSiteContentQuery = `*[_type == "siteContent" && locale == $locale]`;

export async function fetchSiteContentFromSanity(
  locale: Lang,
  base: Dictionary,
): Promise<Dictionary | null> {
  if (!isSanityConfigured) return null;

  const docs = await sanityFetch<SanitySiteContentDoc[]>(allSiteContentQuery, { locale });
  if (!docs?.length) return null;

  const legacy = docs.find((d) => !d.page && d.copy && Object.keys(d.copy).length > 0);
  if (legacy) {
    return mapLegacyDocument(legacy, base);
  }

  const shared = docs.find((d) => d.page === 'shared');
  const home = docs.find((d) => d.page === 'home');
  const insights = docs.find((d) => d.page === 'insights');

  if (!shared && !home && !insights) {
    return null;
  }

  return mapSplitDocuments({ shared, home, insights }, base);
}

function mapSplitDocuments(
  docs: {
    shared?: SanitySiteContentDoc;
    home?: SanitySiteContentDoc;
    insights?: SanitySiteContentDoc;
  },
  base: Dictionary,
): Dictionary {
  let dict = { ...base };

  if (docs.shared?.globalCopy) {
    const globalCopy = docs.shared.globalCopy as Record<string, unknown>;
    dict = deepMerge(dict, globalCopy as Partial<Dictionary>);
    dict = applyBrandFromCms(dict, globalCopy.brand as Record<string, unknown> | undefined);
  }
  if (docs.shared?.navLinks?.length) {
    dict = { ...dict, navLinks: docs.shared.navLinks };
  }

  if (docs.home?.homeCopy) {
    dict = deepMerge(dict, docs.home.homeCopy as Partial<Dictionary>);
  }

  if (docs.insights?.insightsCopy) {
    const ic = docs.insights.insightsCopy as {
      eyebrow?: string;
      title?: string;
      description?: string;
      listing?: Dictionary['insights']['listing'];
      tabs?: Dictionary['insights']['tabs'];
      meta?: { insightsTitle?: string; insightsDescription?: string };
    };
    dict = deepMerge(dict, {
      insights: {
        eyebrow: ic.eyebrow,
        title: ic.title,
        description: ic.description,
        listing: ic.listing,
        tabs: ic.tabs,
      },
      meta: {
        insightsTitle: ic.meta?.insightsTitle,
        insightsDescription: ic.meta?.insightsDescription,
      },
    } as Partial<Dictionary>);
  }

  dict = applyCtaFieldsFromSplit(dict, docs);
  return resolveBrandLogo(dict);
}

function applyCtaFieldsFromSplit(
  dict: Dictionary,
  docs: {
    shared?: SanitySiteContentDoc;
    home?: SanitySiteContentDoc;
    insights?: SanitySiteContentDoc;
  },
): Dictionary {
  let result = dict;
  const global = docs.shared?.globalCopy as { headerCta?: Dictionary['headerCta'] } | undefined;
  const home = docs.home?.homeCopy as {
    hero?: { cta?: Dictionary['hero']['cta'] };
    insightsPreview?: { viewMore?: Dictionary['insightsPreview']['viewMore'] };
    contact?: { emailCta?: Dictionary['contact']['emailCta'] };
  } | undefined;
  const article = docs.shared?.globalCopy as { article?: { cta?: Dictionary['article']['cta'] } } | undefined;

  if (global && 'headerCta' in global) {
    result = { ...result, headerCta: mergeCta(global.headerCta) };
  }
  if (home?.hero && 'cta' in home.hero) {
    result = {
      ...result,
      hero: { ...result.hero, cta: mergeCta(home.hero.cta) },
    };
  }
  if (home?.insightsPreview && 'viewMore' in home.insightsPreview) {
    result = {
      ...result,
      insightsPreview: {
        ...result.insightsPreview,
        viewMore: mergeCta(home.insightsPreview.viewMore),
      },
    };
  }
  if (home?.contact && 'emailCta' in home.contact) {
    result = {
      ...result,
      contact: {
        ...result.contact,
        emailCta: mergeCta(home.contact.emailCta),
      },
    };
  }
  if (article?.article && 'cta' in article.article) {
    result = {
      ...result,
      article: { ...result.article, cta: mergeCta(article.article.cta) },
    };
  }

  return result;
}

/** Legacy single siteContent document (siteContent-en) */
function mapLegacyDocument(doc: SanitySiteContentDoc, base: Dictionary): Dictionary {
  const copy = (doc.copy ?? {}) as Partial<Dictionary> & { brand?: Record<string, unknown> };
  let dict = deepMerge(base, copy);
  dict = applyBrandFromCms(dict, copy.brand);

  if (doc.navLinks?.length) {
    dict = { ...dict, navLinks: doc.navLinks };
  }

  const legacyCta = (label: string | undefined, href: string) =>
    label ? { label, href, show: true as const } : EMPTY_CTA;

  if (doc.navCta) {
    dict = { ...dict, headerCta: legacyCta(doc.navCta as string, '#contact') };
  }

  return resolveBrandLogo(dict);
}
