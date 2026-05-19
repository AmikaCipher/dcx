import { defineField, defineType } from 'sanity';

export const openGraph = defineType({
  name: 'openGraph',
  title: 'Open Graph',
  type: 'object',
  fields: [
    defineField({
      name: 'ogTitle',
      title: 'OG title',
      type: 'string',
      description: 'Defaults to meta title or post title if empty.',
    }),
    defineField({
      name: 'ogDescription',
      title: 'OG description',
      type: 'text',
      rows: 2,
    }),
    defineField({
      name: 'ogImage',
      title: 'OG image',
      type: 'image',
      options: { hotspot: true },
      description: '1200×630 recommended. Falls back to meta / main image.',
      fields: [
        defineField({ name: 'alt', type: 'string', title: 'Alt text' }),
      ],
    }),
    defineField({
      name: 'ogType',
      title: 'OG type',
      type: 'string',
      options: {
        list: [
          { title: 'Article', value: 'article' },
          { title: 'Website', value: 'website' },
        ],
      },
      initialValue: 'article',
    }),
  ],
});
