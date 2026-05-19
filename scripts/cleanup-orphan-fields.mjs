/**
 * Remove obsolete fields from siteContent (e.g. copy.nav after schema change).
 *
 * Usage:
 *   SANITY_API_WRITE_TOKEN=... npm run cms:cleanup
 */
import { createClient } from '@sanity/client';

const projectId = process.env.PUBLIC_SANITY_PROJECT_ID || process.env.SANITY_STUDIO_PROJECT_ID;
const dataset = process.env.PUBLIC_SANITY_DATASET || 'production';
const token = process.env.SANITY_API_WRITE_TOKEN;

if (!projectId || !token) {
  console.error('Set PUBLIC_SANITY_PROJECT_ID and SANITY_API_WRITE_TOKEN');
  process.exit(1);
}

const client = createClient({
  projectId,
  dataset,
  apiVersion: '2024-01-01',
  token,
  useCdn: false,
});

/** Flat legacy field names on siteContent root (pre-copy schema) */
const LEGACY_ROOT_UNSET = [
  'navCta',
  'heroBadge',
  'heroTitle',
  'heroTitleAccent',
  'heroSubtitle',
  'heroFeatures',
  'heroCta',
  'heroStatLabel',
  'heroStatValue',
  'heroStatSub',
  'brandShort',
  'brandFull',
  'logoAlt',
  'skipToContent',
  'whatEyebrow',
  'whatTitle',
  'whatB2b',
  'whatConnect',
  'whatDesign',
  'whatAi',
  'whatSystemOverview',
  'whatCore',
  'whatModules',
  'whatOptimization',
  'whatOptimizationValue',
  'whatTouchpoints',
  'whatTouchpointsValue',
  'whatFlow',
  'whatFlowDesc',
  'problemEyebrow',
  'problemTitle',
  'problemItems',
  'infraEyebrow',
  'infraTitle',
  'infraSubtitle',
  'infraSteps',
  'infraBullets',
  'infraFlow',
  'platformEyebrow',
  'platformTitle',
  'platformModules',
  'serveTitle',
  'serveSubtitle',
  'serveIndustries',
  'insightsEyebrow',
  'insightsTitle',
  'insightsViewMore',
  'faqEyebrow',
  'faqTitle',
  'faqSubtitle',
  'faqItems',
  'contactTitle',
  'contactSubtitle',
  'contactCta',
  'contactCtaSub',
  'contactSubmit',
  'contactEmail',
  'contactFormAriaLabel',
  'contactFieldName',
  'contactFieldEmail',
  'contactFieldPhone',
  'contactFieldCompany',
  'contactFieldJobTitle',
  'contactFieldIndustry',
  'contactFieldBrief',
  'contactIndustries',
  'footerDescription',
  'footerCompany',
  'footerLegal',
  'footerPrivacy',
  'footerCredit',
  'insightsAll',
  'insightsNews',
  'insightsArticles',
  'articleHome',
  'articleRelated',
  'articleCtaTitle',
  'articleCtaSubtitle',
  'articleCtaButton',
  'metaHomeTitle',
  'metaHomeDescription',
  'metaInsightsTitle',
  'metaInsightsDescription',
];

const DOC_IDS = (locale) => [
  `siteContent-${locale}`,
  `siteContent-${locale}-shared`,
  `siteContent-${locale}-home`,
  `siteContent-${locale}-insights`,
];

for (const locale of ['en', 'th']) {
  for (const id of DOC_IDS(locale)) {
    const doc = await client.getDocument(id);
    if (!doc) continue;

    const patch = client.patch(id);

    if (doc.copy?.nav) {
      patch.unset(['copy.nav']);
      console.log(`✓ ${id}: removed copy.nav`);
    }

    for (const key of LEGACY_ROOT_UNSET) {
      if (key in doc) {
        patch.unset([key]);
        console.log(`✓ ${id}: removed root.${key}`);
      }
    }

    await patch.commit();
  }
}

console.log('Done. Refresh Studio — warning should be gone.');
