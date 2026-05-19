import { defineField, defineType } from 'sanity';

export const platformModuleItem = defineType({
  name: 'platformModuleItem',
  title: 'Platform module',
  type: 'object',
  fields: [
    defineField({ name: 'title', title: 'Title', type: 'string', validation: (R) => R.required() }),
    defineField({ name: 'desc', title: 'Description', type: 'text', rows: 3, validation: (R) => R.required() }),
  ],
  preview: {
    select: { title: 'title', subtitle: 'desc' },
  },
});
