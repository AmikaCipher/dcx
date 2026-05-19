import { defineField, defineType } from 'sanity';

export const navLink = defineType({
  name: 'navLink',
  title: 'Navigation link',
  type: 'object',
  fields: [
    defineField({
      name: 'label',
      title: 'Label',
      type: 'string',
      validation: (R) => R.required(),
    }),
    defineField({
      name: 'href',
      title: 'Link (path or anchor)',
      description: 'Examples: #solutions, /insights, /#contact',
      type: 'string',
      validation: (R) => R.required(),
    }),
  ],
  preview: {
    select: { title: 'label', subtitle: 'href' },
  },
});
