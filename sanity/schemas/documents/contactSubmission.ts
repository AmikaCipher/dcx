import { defineField, defineType } from 'sanity';

export const contactSubmission = defineType({
  name: 'contactSubmission',
  title: 'Form submission',
  type: 'document',
  readOnly: true,
  orderings: [
    {
      title: 'Newest first',
      name: 'submittedAtDesc',
      by: [{ field: 'submittedAt', direction: 'desc' }],
    },
  ],
  preview: {
    select: {
      name: 'name',
      email: 'email',
      company: 'company',
      submittedAt: 'submittedAt',
    },
    prepare({ name, email, company, submittedAt }) {
      const date = submittedAt ? new Date(submittedAt).toLocaleString() : '';
      return {
        title: name || 'Unknown',
        subtitle: [email, company, date].filter(Boolean).join(' · '),
      };
    },
  },
  fields: [
    defineField({
      name: 'submittedAt',
      title: 'Submitted at',
      type: 'datetime',
      initialValue: () => new Date().toISOString(),
    }),
    defineField({ name: 'name', title: 'Full name', type: 'string' }),
    defineField({ name: 'email', title: 'Email', type: 'string' }),
    defineField({ name: 'phone', title: 'Phone', type: 'string' }),
    defineField({ name: 'company', title: 'Company', type: 'string' }),
    defineField({ name: 'jobTitle', title: 'Job title', type: 'string' }),
    defineField({ name: 'industry', title: 'Industry', type: 'string' }),
    defineField({ name: 'companySize', title: 'Company size', type: 'string' }),
    defineField({ name: 'primaryInterest', title: 'Primary interest', type: 'string' }),
    defineField({ name: 'projectTimeline', title: 'Project timeline', type: 'string' }),
    defineField({
      name: 'currentSystems',
      title: 'Current systems/platforms',
      type: 'string',
    }),
    defineField({
      name: 'brief',
      title: 'Project brief',
      type: 'text',
      rows: 5,
    }),
    defineField({
      name: 'locale',
      title: 'Site locale',
      type: 'string',
      options: { list: [{ title: 'English', value: 'en' }] },
    }),
    defineField({
      name: 'emailStatus',
      title: 'Email delivery',
      type: 'string',
      options: {
        list: [
          { title: 'Sent', value: 'sent' },
          { title: 'Failed', value: 'failed' },
          { title: 'Skipped', value: 'skipped' },
        ],
        layout: 'radio',
      },
      initialValue: 'skipped',
    }),
    defineField({
      name: 'source',
      title: 'Source',
      type: 'string',
      initialValue: 'website',
      readOnly: true,
    }),
  ],
});
