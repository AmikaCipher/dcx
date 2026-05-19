import type { ButtonVariant } from '../lib/design-system';

export interface NavLink {
  label: string;
  href: string;
  /** Mark current page for aria-current */
  current?: boolean;
}

export interface ActionLink {
  label: string;
  href: string;
  variant?: ButtonVariant;
}

export interface HeroStat {
  label: string;
  value: string;
  description?: string;
}

export interface FeatureItem {
  title: string;
  description: string;
  /** Icon key from feature-icons.ts, or legacy numeric label */
  icon?: string;
}

export interface TestimonialItem {
  quote: string;
  author: string;
  role?: string;
  company?: string;
  avatarSrc?: string;
  avatarAlt?: string;
}

export interface BlogCardData {
  title: string;
  excerpt: string;
  date: Date | string;
  category?: string;
  href?: string;
  imageSrc?: string;
  imageAlt?: string;
}

export interface PricingTier {
  name: string;
  price: string;
  period?: string;
  description?: string;
  features: string[];
  cta: ActionLink;
  highlighted?: boolean;
  badge?: string;
}

export interface FAQItem {
  question: string;
  answer: string;
}

export interface FooterColumn {
  title: string;
  links: NavLink[];
}

export interface LangSwitch {
  label: string;
  href: string;
  hreflang: string;
}
