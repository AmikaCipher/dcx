import { defineField, defineType } from 'sanity';

export const insightTab = defineType({
  name: 'insightTab',
  title: 'Insights tab',
  type: 'object',
  fields: [
    defineField({
      name: 'id',
      title: 'Tab ID',
      type: 'string',
      options: {
        list: [
          { title: 'All', value: 'all' },
          { title: 'News', value: 'news' },
          { title: 'Articles', value: 'articles' },
        ],
        layout: 'radio',
      },
      validation: (R) => R.required(),
    }),
    defineField({
      name: 'show',
      title: 'Show tab',
      type: 'boolean',
      initialValue: true,
      options: { layout: 'switch' },
    }),
    defineField({
      name: 'label',
      title: 'Tab label',
      description: 'Pill label in nav; also used as H1 on News / Articles pages',
      type: 'string',
      hidden: ({ parent }) => parent?.show === false,
      validation: (R) => R.required(),
    }),
    defineField({
      name: 'href',
      title: 'Link',
      description: 'e.g. /insights, /insights/news',
      type: 'string',
      hidden: ({ parent }) => parent?.show === false,
      validation: (R) => R.required(),
    }),
    defineField({
      name: 'description',
      title: 'Page intro',
      description:
        'Paragraph under the headline on this tab’s page. For “All”, use the main Page intro on Insights copy instead.',
      type: 'text',
      rows: 3,
      hidden: ({ parent }) => parent?.show === false || parent?.id === 'all',
    }),
    defineField({
      name: 'metaTitle',
      title: 'SEO title',
      type: 'string',
      hidden: ({ parent }) => parent?.show === false || parent?.id === 'all',
    }),
    defineField({
      name: 'metaDescription',
      title: 'SEO description',
      type: 'text',
      rows: 2,
      hidden: ({ parent }) => parent?.show === false || parent?.id === 'all',
    }),
  ],
  preview: {
    select: { title: 'label', subtitle: 'href', id: 'id', show: 'show' },
    prepare({ title, subtitle, id, show }) {
      return {
        title: show === false ? `(hidden) ${id}` : `${title ?? id}`,
        subtitle,
      };
    },
  },
});
