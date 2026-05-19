import { defineField, defineType } from 'sanity';

/** Bilingual string for category labels and similar UI copy */
export const localeString = defineType({
  name: 'localeString',
  title: 'Localized string',
  type: 'object',
  fields: [
    defineField({ name: 'en', title: 'English', type: 'string' }),
    defineField({ name: 'th', title: 'Thai', type: 'string' }),
  ],
});
