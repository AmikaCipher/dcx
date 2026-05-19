/**
 * Seed 3 siteContent docs per locale: shared, home, insights
 *
 * Usage: SANITY_API_WRITE_TOKEN=... npm run seed:content
 */
import { createClient } from '@sanity/client';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');

const projectId = process.env.PUBLIC_SANITY_PROJECT_ID || process.env.SANITY_STUDIO_PROJECT_ID;
const dataset = process.env.PUBLIC_SANITY_DATASET || 'production';
const token = process.env.SANITY_API_WRITE_TOKEN;

if (!projectId || !token) {
  console.error('Set PUBLIC_SANITY_PROJECT_ID and SANITY_API_WRITE_TOKEN');
  process.exit(1);
}

const client = createClient({ projectId, dataset, apiVersion: '2024-01-01', token, useCdn: false });

const MENU = {
  en: [
    { label: 'Solutions', href: '#solutions' },
    { label: 'Platform', href: '#platform' },
    { label: 'Insights', href: '#insights' },
    { label: 'Contact', href: '#contact' },
  ],
  th: [
    { label: 'โซลูชัน', href: '#solutions' },
    { label: 'แพลตฟอร์ม', href: '#platform' },
    { label: 'อินไซท์', href: '#insights' },
    { label: 'ติดต่อ', href: '#contact' },
  ],
};

function loadLocale(locale) {
  const raw = JSON.parse(readFileSync(join(root, 'src/i18n/locales', `${locale}.json`), 'utf8'));
  const { _comment, nav, ...rest } = raw;
  return rest;
}

function withKeys(items, type, prefix, mapItem = (x) => x) {
  return items.map((item, i) => ({ _type: type, _key: `${prefix}-${i}`, ...mapItem(item) }));
}

function prepareHomeCopy(d) {
  const {
    headerCta,
    brand,
    footer,
    a11y,
    article,
    meta,
    insights,
    insightsPreview,
    hero,
    whatWeDo,
    problem,
    infrastructure,
    platform,
    whoWeServe,
    faq,
    contact,
  } = d;

  return {
    hero,
    whatWeDo,
    problem,
    infrastructure,
    platform: {
      ...platform,
      modules: withKeys(platform.modules, 'platformModuleItem', 'pm', (m) => ({
        title: m.title,
        desc: m.desc,
      })),
    },
    whoWeServe,
    insightsPreview,
    faq: {
      ...faq,
      items: withKeys(faq.items, 'faqItem', 'faq', (item) => ({ q: item.q, a: item.a })),
    },
    contact,
  };
}

function prepareGlobalCopy(d) {
  const { headerCta, brand, footer, a11y, article, meta } = d;
  return {
    headerCta,
    brand,
    footer,
    a11y,
    article,
    meta: { homeTitle: meta.homeTitle, homeDescription: meta.homeDescription },
  };
}

function prepareInsightsCopy(d) {
  const { insights, meta } = d;
  return {
    eyebrow: insights.eyebrow,
    title: insights.title,
    description: insights.description,
    listing: insights.listing,
    tabs: withKeys(insights.tabs, 'insightTab', 'tab', (t) => ({
      id: t.id,
      label: t.label,
      href: t.href,
      show: t.show,
      ...(t.description ? { description: t.description } : {}),
      ...(t.metaTitle ? { metaTitle: t.metaTitle } : {}),
      ...(t.metaDescription ? { metaDescription: t.metaDescription } : {}),
    })),
    meta: {
      insightsTitle: meta.insightsTitle,
      insightsDescription: meta.insightsDescription,
    },
  };
}

function docsForLocale(locale, d) {
  const labels = {
    en: { shared: 'Global — English', home: 'Homepage — English', insights: 'Insights — English' },
    th: { shared: 'Global — Thai', home: 'Homepage — Thai', insights: 'Insights — Thai' },
  };
  const navLinks = MENU[locale].map((item, i) => ({
    _type: 'navLink',
    _key: `nav-${i}`,
    label: item.label,
    href: item.href,
  }));

  return [
    {
      _id: `siteContent-${locale}-shared`,
      _type: 'siteContent',
      locale,
      page: 'shared',
      title: labels[locale].shared,
      navLinks,
      globalCopy: prepareGlobalCopy(d),
    },
    {
      _id: `siteContent-${locale}-home`,
      _type: 'siteContent',
      locale,
      page: 'home',
      title: labels[locale].home,
      homeCopy: prepareHomeCopy(d),
    },
    {
      _id: `siteContent-${locale}-insights`,
      _type: 'siteContent',
      locale,
      page: 'insights',
      title: labels[locale].insights,
      insightsCopy: prepareInsightsCopy(d),
    },
  ];
}

for (const locale of ['en']) {
  for (const doc of docsForLocale(locale, loadLocale(locale))) {
    await client.createOrReplace(doc);
    console.log(`✓ ${doc._id}`);
  }
  try {
    await client.delete(`siteContent-${locale}`);
  } catch {
    /* old single doc may not exist */
  }
}

console.log('Done → Site content → English → Global / Homepage / Insights pages');
