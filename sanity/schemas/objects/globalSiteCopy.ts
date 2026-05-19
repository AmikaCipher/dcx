import { defineField, defineType } from 'sanity';

/** Menu, brand, footer, article template, home SEO */
export const globalSiteCopy = defineType({
  name: 'globalSiteCopy',
  title: 'Global site copy',
  type: 'object',
  groups: [
    { name: 'ctas', title: 'CTA buttons' },
    { name: 'brand', title: 'Brand' },
    { name: 'footer', title: 'Footer' },
    { name: 'article', title: 'Article pages' },
    { name: 'meta', title: 'SEO — Home' },
    { name: 'a11y', title: 'Accessibility' },
  ],
  fields: [
    defineField({ name: 'headerCta', title: 'Header CTA', type: 'ctaButton', group: 'ctas' }),
    defineField({
      name: 'brand',
      title: 'Brand',
      type: 'object',
      group: 'brand',
      fields: [
        defineField({
          name: 'short',
          title: 'Short name (header)',
          type: 'string',
          description: 'Text beside the logo in the header. Leave empty to show logo only.',
        }),
        defineField({
          name: 'full',
          title: 'Full name (footer)',
          type: 'string',
          description: 'Text beside the logo in the footer. Leave empty to show logo only.',
        }),
        defineField({
          name: 'logo',
          title: 'Logo image',
          type: 'image',
          description: 'Header and footer logo. Square PNG/WebP recommended (min. 80×80px). Falls back to /logo.png if empty.',
          options: { hotspot: true },
        }),
        defineField({ name: 'logoAlt', title: 'Logo alt text', type: 'string' }),
        defineField({
          name: 'favicon',
          title: 'Favicon',
          type: 'image',
          description:
            'Browser tab icon. Square PNG/WebP/SVG (32×32 or larger). Falls back to /favicon.svg, then logo if empty.',
          options: { hotspot: true },
        }),
      ],
    }),
    defineField({
      name: 'footer',
      title: 'Footer',
      type: 'object',
      group: 'footer',
      fields: [
        defineField({ name: 'company', title: 'Company column', type: 'string' }),
        defineField({ name: 'legal', title: 'Legal column', type: 'string' }),
        defineField({ name: 'privacy', title: 'Privacy link', type: 'string' }),
        defineField({ name: 'credit', title: 'Copyright', type: 'string' }),
        defineField({ name: 'description', title: 'Tagline', type: 'text', rows: 3 }),
      ],
    }),
    defineField({
      name: 'a11y',
      title: 'Accessibility',
      type: 'object',
      group: 'a11y',
      fields: [defineField({ name: 'skipToContent', title: 'Skip link', type: 'string' })],
    }),
    defineField({
      name: 'article',
      title: 'Article',
      type: 'object',
      group: 'article',
      fields: [
        defineField({ name: 'home', title: 'Breadcrumb home', type: 'string' }),
        defineField({
          name: 'backToCategory',
          title: 'Back link',
          description: 'Use {category} for the category name',
          type: 'string',
        }),
        defineField({
          name: 'readingTime',
          title: 'Reading time',
          description: 'Use {minutes} for the count',
          type: 'string',
        }),
        defineField({ name: 'share', title: 'Share label', type: 'string' }),
        defineField({ name: 'copyLink', title: 'Copy link', type: 'string' }),
        defineField({ name: 'copied', title: 'Copied feedback', type: 'string' }),
        defineField({ name: 'shareOnLinkedIn', title: 'LinkedIn aria', type: 'string' }),
        defineField({ name: 'shareOnX', title: 'X aria', type: 'string' }),
        defineField({ name: 'nativeShare', title: 'Native share aria', type: 'string' }),
        defineField({ name: 'sharePrompt', title: 'Bottom share prompt', type: 'string' }),
        defineField({ name: 'related', title: 'Related title', type: 'string' }),
        defineField({ name: 'relatedSubtitle', title: 'Related subtitle', type: 'text', rows: 2 }),
        defineField({ name: 'ctaTitle', title: 'CTA title', type: 'string' }),
        defineField({ name: 'ctaSubtitle', title: 'CTA subtitle', type: 'text', rows: 2 }),
        defineField({ name: 'cta', title: 'CTA button', type: 'ctaButton' }),
      ],
    }),
    defineField({
      name: 'meta',
      title: 'SEO',
      type: 'object',
      group: 'meta',
      fields: [
        defineField({ name: 'homeTitle', title: 'Home title', type: 'string' }),
        defineField({ name: 'homeDescription', title: 'Home description', type: 'text', rows: 2 }),
      ],
    }),
  ],
});
