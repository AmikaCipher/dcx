import { defineArrayMember, defineField, defineType } from 'sanity';

export const SITE_CONTENT_PAGES = [
  { value: 'shared', title: 'Global & menu' },
  { value: 'home', title: 'Homepage' },
  { value: 'insights', title: 'Insights pages' },
] as const;

export type SiteContentPage = (typeof SITE_CONTENT_PAGES)[number]['value'];

export const siteContent = defineType({
  name: 'siteContent',
  title: 'Site content',
  type: 'document',
  groups: [
    { name: 'settings', title: 'Settings', default: true },
    { name: 'menu', title: 'Menu links' },
    { name: 'copy', title: 'Content' },
  ],
  fields: [
    defineField({
      name: 'locale',
      title: 'Language',
      type: 'string',
      group: 'settings',
      options: {
        list: [
          { title: 'English', value: 'en' },
          { title: 'Thai', value: 'th' },
        ],
        layout: 'radio',
      },
      validation: (R) => R.required(),
    }),
    defineField({
      name: 'page',
      title: 'Page',
      type: 'string',
      group: 'settings',
      options: {
        list: [...SITE_CONTENT_PAGES],
        layout: 'radio',
      },
      validation: (R) => R.required(),
    }),
    defineField({
      name: 'title',
      title: 'Internal label',
      type: 'string',
      group: 'settings',
      validation: (R) => R.required(),
    }),
    defineField({
      name: 'navLinks',
      title: 'Main menu links',
      type: 'array',
      group: 'menu',
      of: [defineArrayMember({ type: 'navLink' })],
      hidden: ({ document }) => document?.page !== 'shared',
    }),
    defineField({
      name: 'globalCopy',
      title: 'Content',
      type: 'globalSiteCopy',
      group: 'copy',
      hidden: ({ document }) => document?.page !== 'shared',
    }),
    defineField({
      name: 'homeCopy',
      title: 'Content',
      type: 'homeSiteCopy',
      group: 'copy',
      hidden: ({ document }) => document?.page !== 'home',
    }),
    defineField({
      name: 'insightsCopy',
      title: 'Content',
      type: 'insightsPageCopy',
      group: 'copy',
      hidden: ({ document }) => document?.page !== 'insights',
    }),
    /** @deprecated monolithic copy — migrated to split docs */
    defineField({
      name: 'copy',
      title: 'Legacy copy',
      type: 'siteCopy',
      hidden: true,
    }),
  ],
  preview: {
    select: { title: 'title', locale: 'locale', page: 'page' },
    prepare({ title, locale, page }) {
      return { title: title ?? 'Site content', subtitle: [page, locale?.toUpperCase()].filter(Boolean).join(' · ') };
    },
  },
});
