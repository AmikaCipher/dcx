import { defineArrayMember, defineField, defineType } from 'sanity';

/** /insights listing pages only */
export const insightsPageCopy = defineType({
  name: 'insightsPageCopy',
  title: 'Insights page copy',
  type: 'object',
  groups: [
    { name: 'content', title: 'Page content', default: true },
    { name: 'listing', title: 'Search & pagination' },
    { name: 'meta', title: 'SEO' },
  ],
  fields: [
    defineField({
      name: 'eyebrow',
      title: 'Eyebrow',
      type: 'string',
      group: 'content',
    }),
    defineField({
      name: 'title',
      title: 'Page headline',
      description: 'หัวข้อใหญ่เมื่ออยู่แท็บ All Insights',
      type: 'string',
      group: 'content',
    }),
    defineField({
      name: 'description',
      title: 'Page intro (All Insights)',
      description: 'Intro on /insights only. News and Articles use each tab’s Page intro below.',
      type: 'text',
      rows: 3,
      group: 'content',
    }),
    defineField({
      name: 'listing',
      title: 'Search & pagination labels',
      description: 'Search box, result counts, and pagination on /insights listing pages.',
      type: 'object',
      group: 'listing',
      fields: [
        defineField({ name: 'searchLabel', title: 'Search label', type: 'string' }),
        defineField({ name: 'searchPlaceholder', title: 'Search placeholder', type: 'string' }),
        defineField({ name: 'noResults', title: 'No results message', type: 'string' }),
        defineField({ name: 'clearSearch', title: 'Clear search button', type: 'string' }),
        defineField({
          name: 'showing',
          title: 'Showing count',
          description: 'Use {from}, {to}, and {total} placeholders.',
          type: 'string',
        }),
        defineField({ name: 'pagination', title: 'Pagination nav label (a11y)', type: 'string' }),
        defineField({ name: 'previous', title: 'Previous page', type: 'string' }),
        defineField({ name: 'next', title: 'Next page', type: 'string' }),
        defineField({
          name: 'pageOf',
          title: 'Page X of Y',
          description: 'Use {page} and {total} placeholders.',
          type: 'string',
        }),
        defineField({ name: 'readMore', title: 'Read more link', type: 'string' }),
      ],
    }),
    defineField({
      name: 'tabs',
      title: 'Category tabs',
      description:
        'Pill navigation plus per-page copy for /insights/news and /insights/articles (intro + SEO on each tab).',
      type: 'array',
      of: [defineArrayMember({ type: 'insightTab' })],
      group: 'content',
    }),
    defineField({
      name: 'meta',
      title: 'SEO',
      type: 'object',
      group: 'meta',
      fields: [
        defineField({ name: 'insightsTitle', title: 'Meta title', type: 'string' }),
        defineField({ name: 'insightsDescription', title: 'Meta description', type: 'text', rows: 2 }),
      ],
    }),
  ],
});
