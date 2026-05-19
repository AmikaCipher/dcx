export type ContactFormSettings = {
  saveToCms?: boolean;
  sendEmail?: boolean;
  /** @deprecated Use recipientEmails — still read for older CMS documents */
  recipientEmail?: string;
  recipientEmails?: string[];
  subjectPrefix?: string;
  honeypotEnabled?: boolean;
  turnstileEnabled?: boolean;
  minSubmitSeconds?: number;
};

export type EmailDeliveryStatus = 'sent' | 'failed' | 'skipped';

export type ContactPayload = {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  title?: string;
  industry?: string;
  companySize?: string;
  primaryInterest?: string;
  projectTimeline?: string;
  currentSystems?: string;
  brief?: string;
  locale?: string;
  /** Honeypot — must stay empty */
  website?: string;
  _formStartedAt?: number;
  turnstileToken?: string;
};
