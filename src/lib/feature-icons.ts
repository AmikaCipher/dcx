/** Inline SVG icon names for feature cards — zero extra HTTP requests. */
export type FeatureIconName =
  | 'b2b'
  | 'connect'
  | 'design'
  | 'ai'
  | 'cdp'
  | 'intelligence'
  | 'crm'
  | 'automation'
  | 'api'
  | 'analytics'
  | 'retail'
  | 'finance'
  | 'health'
  | 'hospitality'
  | 'enterprise'
  | 'saas';

export const featureIconNames: FeatureIconName[] = [
  'b2b',
  'connect',
  'design',
  'ai',
  'cdp',
  'intelligence',
  'crm',
  'automation',
  'api',
  'analytics',
  'retail',
  'finance',
  'health',
  'hospitality',
  'enterprise',
  'saas',
];

export function isFeatureIconName(value: string): value is FeatureIconName {
  return (featureIconNames as string[]).includes(value);
}
