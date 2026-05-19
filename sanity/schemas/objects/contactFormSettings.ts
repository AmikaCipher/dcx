import { defineField, defineType } from 'sanity';

export const contactFormSettings = defineType({
  name: 'contactFormSettings',
  title: 'Contact form delivery & spam protection',
  type: 'object',
  fields: [
    defineField({
      name: 'saveToCms',
      title: 'Save submissions in CMS',
      type: 'boolean',
      description: 'Store each inquiry under “Form submissions” in this Studio.',
      initialValue: true,
    }),
    defineField({
      name: 'sendEmail',
      title: 'Send email notification',
      type: 'boolean',
      description: 'Requires RESEND_API_KEY and CONTACT_FROM_EMAIL on Cloudflare.',
      initialValue: true,
    }),
    defineField({
      name: 'recipientEmails',
      title: 'Recipient emails',
      type: 'array',
      description: 'One or more inboxes that receive form submissions. Add each address on its own line.',
      of: [{ type: 'string' }],
      validation: (rule) =>
        rule.custom((emails, context) => {
          const parent = context.parent as { sendEmail?: boolean };
          if (parent?.sendEmail === false) return true;
          if (!Array.isArray(emails) || emails.length === 0) {
            return 'Add at least one recipient when email notifications are enabled';
          }
          const invalid = emails.filter(
            (e) => typeof e !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim()),
          );
          return invalid.length === 0 || 'Every entry must be a valid email address';
        }),
    }),
    defineField({
      name: 'subjectPrefix',
      title: 'Email subject prefix',
      type: 'string',
      initialValue: 'DCX Business Inquiry',
    }),
    defineField({
      name: 'honeypotEnabled',
      title: 'Honeypot (anti-bot)',
      type: 'boolean',
      description: 'Hidden field that bots fill in; submissions with it filled are rejected.',
      initialValue: true,
    }),
    defineField({
      name: 'turnstileEnabled',
      title: 'Cloudflare Turnstile',
      type: 'boolean',
      description:
        'Requires PUBLIC_TURNSTILE_SITE_KEY and TURNSTILE_SECRET_KEY in Cloudflare env. Invisible challenge for humans.',
      initialValue: true,
    }),
    defineField({
      name: 'minSubmitSeconds',
      title: 'Minimum seconds before submit',
      type: 'number',
      description: 'Reject submissions faster than this (reduces bot floods).',
      initialValue: 3,
      validation: (rule) => rule.min(0).max(120),
    }),
  ],
});
