import { author } from './documents/author';
import { blogPost } from './documents/blogPost';
import { contactSubmission } from './documents/contactSubmission';
import { category } from './documents/category';
import { siteContent } from './documents/siteContent';
import { faqItem } from './objects/faqItem';
import { featureCard } from './objects/featureCard';
import { localeString } from './objects/localeString';
import { navLink } from './objects/navLink';
import { openGraph } from './objects/openGraph';
import { platformModuleItem } from './objects/platformModuleItem';
import { contactFormSettings } from './objects/contactFormSettings';
import { ctaButton } from './objects/ctaButton';
import { insightTab } from './objects/insightTab';
import { globalSiteCopy } from './objects/globalSiteCopy';
import { homeSiteCopy } from './objects/homeSiteCopy';
import { insightsPageCopy } from './objects/insightsPageCopy';
import { siteCopy } from './objects/siteCopy';
import { seo } from './objects/seo';

export const schemaTypes = [
  siteContent,
  blogPost,
  contactSubmission,
  author,
  category,
  seo,
  openGraph,
  localeString,
  featureCard,
  faqItem,
  platformModuleItem,
  navLink,
  siteCopy,
  globalSiteCopy,
  homeSiteCopy,
  insightsPageCopy,
  ctaButton,
  contactFormSettings,
  insightTab,
];
