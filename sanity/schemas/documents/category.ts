import { defineField, defineType } from 'sanity';

export const category = defineType({
  name: 'category',
  title: 'Category',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'localeString',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {
        source: (doc: { title?: { en?: string } }) => doc.title?.en,
        maxLength: 96,
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'kind',
      title: 'Insight kind',
      type: 'string',
      description: 'Maps to /insights/news or /insights/articles routes.',
      options: {
        list: [
          { title: 'News', value: 'news' },
          { title: 'Articles', value: 'articles' },
        ],
        layout: 'radio',
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'localeString',
    }),
    defineField({
      name: 'seo',
      title: 'SEO',
      type: 'seo',
    }),
    defineField({
      name: 'openGraph',
      title: 'Open Graph',
      type: 'openGraph',
    }),
  ],
  preview: {
    select: {
      title: 'title.en',
      subtitle: 'kind',
    },
    prepare({ title, subtitle }) {
      return { title, subtitle: subtitle ? `Kind: ${subtitle}` : '' };
    },
  },
});
