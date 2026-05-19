import { defineField, defineType } from 'sanity';

export const ctaButton = defineType({
  name: 'ctaButton',
  title: 'CTA button',
  type: 'object',
  fields: [
    defineField({
      name: 'show',
      title: 'Show button',
      type: 'boolean',
      initialValue: true,
      options: { layout: 'switch' },
    }),
    defineField({
      name: 'label',
      title: 'Button text',
      type: 'string',
      hidden: ({ parent }) => parent?.show === false,
    }),
    defineField({
      name: 'href',
      title: 'Link',
      description: 'Examples: #contact, /insights, mailto:hello@example.com',
      type: 'string',
      hidden: ({ parent }) => parent?.show === false,
    }),
  ],
  preview: {
    select: { title: 'label', subtitle: 'href', show: 'show' },
    prepare({ title, subtitle, show }) {
      return {
        title: show === false ? `(hidden) ${title}` : title,
        subtitle,
      };
    },
  },
});
