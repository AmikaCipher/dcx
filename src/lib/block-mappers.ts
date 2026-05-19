/**
 * Maps site i18n dictionary → reusable block component props.
 */
import type { Dictionary } from '../types/dictionary';
import type { Lang } from '../i18n/ui';
import { useTranslatedPath } from '../i18n/ui';
import { resolveCta } from './cta';
import { getBrandLogoSrc } from './brandLogo';
import { buildNavLinks } from './nav';
import type { PostListItem } from './cms';
import type { BlogCardData, FAQItem, FooterColumn, HeroStat } from '../types/blocks';

export function createPathHelper(lang: Lang) {
  return useTranslatedPath(lang);
}

export function mapNavbarProps(dict: Dictionary, lang: Lang) {
  const t = createPathHelper(lang);

  return {
    homeHref: t('/'),
    brandName: dict.brand.short?.trim() || undefined,
    logoSrc: getBrandLogoSrc(dict),
    logoAlt: dict.brand.logoAlt,
    links: buildNavLinks(dict, lang),
    cta: resolveCta(dict.headerCta, lang),
  };
}

/** @deprecated Use mapNavbarProps — English-only site, no language switch */
export function mapNavbarPropsWithPath(dict: Dictionary, lang: Lang, _pathname?: string) {
  return mapNavbarProps(dict, lang);
}

export function mapHeroProps(dict: Dictionary, lang: Lang) {
  let title = dict.hero.title?.trim() ?? '';
  let titleAccent = dict.hero.titleAccent?.trim() ?? '';

  if (title && !titleAccent) {
    const words = title.split(/\s+/);
    titleAccent = words.slice(-2).join(' ');
    title = words.slice(0, -2).join(' ');
  }

  const stats: HeroStat[] = [];
  const statLabel = dict.hero.statLabel?.trim();
  const statValue = dict.hero.statValue?.trim();
  const statSub = dict.hero.statSub?.trim();
  if (statLabel || statValue || statSub) {
    stats.push({
      label: statLabel ?? '',
      value: statValue ?? '',
      description: statSub ?? '',
    });
  }

  return {
    badge: dict.hero.badge?.trim() || undefined,
    title,
    titleAccent: titleAccent || undefined,
    subtitle: dict.hero.subtitle?.trim() || undefined,
    tags: (dict.hero.features ?? []).filter((t) => t?.trim()),
    primaryCta: resolveCta(dict.hero.cta, lang),
    stats,
  };
}

export function mapFooterProps(dict: Dictionary, lang: Lang) {
  const t = createPathHelper(lang);
  const nav = buildNavLinks(dict, lang);

  const columns: FooterColumn[] = [];

  const companyTitle = dict.footer.company?.trim();
  if (companyTitle && nav.length) {
    columns.push({
      title: companyTitle,
      links: nav.map((item) => ({ label: item.label, href: item.href })),
    });
  }

  const legalTitle = dict.footer.legal?.trim();
  const privacy = dict.footer.privacy?.trim();
  if (legalTitle && privacy) {
    columns.push({
      title: legalTitle,
      links: [{ label: privacy, href: '#' }],
    });
  }

  return {
    homeHref: t('/'),
    brandName: dict.brand.full?.trim() || undefined,
    logoSrc: getBrandLogoSrc(dict),
    logoAlt: dict.brand.logoAlt,
    description: dict.footer.description?.trim() || undefined,
    columns,
    copyright: dict.footer.credit?.trim() ?? '',
  };
}

export function mapFAQItems(dict: Dictionary): FAQItem[] {
  return dict.faq.items
    .filter((item) => item.q?.trim() && item.a?.trim())
    .map((item) => ({
      question: item.q.trim(),
      answer: item.a.trim(),
    }));
}

export function mapPostsToBlogCards(posts: PostListItem[]): BlogCardData[] {
  return posts.map((post) => ({
    title: post.title,
    excerpt: post.excerpt,
    date: post.date,
    category: post.category,
    imageSrc: post.image,
    href: post.href,
  }));
}
