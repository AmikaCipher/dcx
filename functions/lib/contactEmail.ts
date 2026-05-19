import type { ContactPayload } from './contactTypes';
import { uniqueEmails } from './contactRecipients';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function row(label: string, value: string): string {
  if (!value.trim()) return '';
  return `<tr><td style="padding:8px 12px 8px 0;color:#666;vertical-align:top">${escapeHtml(label)}</td><td style="padding:8px 0">${escapeHtml(value)}</td></tr>`;
}

export async function sendContactEmail(options: {
  apiKey: string;
  from: string;
  to: string | string[];
  subjectPrefix: string;
  payload: ContactPayload;
}): Promise<{ ok: true } | { ok: false; status: number; message: string }> {
  const { apiKey, from, subjectPrefix, payload } = options;
  const to = uniqueEmails(Array.isArray(options.to) ? options.to : [options.to]);
  if (!to.length) {
    return { ok: false, status: 400, message: 'No recipient addresses' };
  }
  const subject = `${subjectPrefix} — ${payload.name}`.slice(0, 200);

  const html = `
    <h2 style="font-family:sans-serif;color:#111">New business inquiry</h2>
    <table style="font-family:sans-serif;font-size:14px;border-collapse:collapse">
      ${row('Name', payload.name)}
      ${row('Email', payload.email)}
      ${row('Phone', payload.phone ?? '')}
      ${row('Company', payload.company ?? '')}
      ${row('Job title', payload.title ?? '')}
      ${row('Industry', payload.industry ?? '')}
      ${row('Company size', payload.companySize ?? '')}
      ${row('Primary interest', payload.primaryInterest ?? '')}
      ${row('Project timeline', payload.projectTimeline ?? '')}
      ${row('Current systems', payload.currentSystems ?? '')}
      ${row('Brief', payload.brief ?? '')}
    </table>
  `.trim();

  const text = [
    'New business inquiry',
    '',
    `Name: ${payload.name}`,
    `Email: ${payload.email}`,
    payload.phone ? `Phone: ${payload.phone}` : '',
    payload.company ? `Company: ${payload.company}` : '',
    payload.title ? `Job title: ${payload.title}` : '',
    payload.industry ? `Industry: ${payload.industry}` : '',
    payload.companySize ? `Company size: ${payload.companySize}` : '',
    payload.primaryInterest ? `Primary interest: ${payload.primaryInterest}` : '',
    payload.projectTimeline ? `Project timeline: ${payload.projectTimeline}` : '',
    payload.currentSystems ? `Current systems: ${payload.currentSystems}` : '',
    payload.brief ? `Brief:\n${payload.brief}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      // Resend: string for one recipient, string[] for several (do not wrap array again)
      to: to.length === 1 ? to[0] : to,
      reply_to: payload.email,
      subject,
      html,
      text,
    }),
  });

  if (!res.ok) {
    const errBody = await res.text().catch(() => '');
    return { ok: false, status: res.status, message: errBody || res.statusText };
  }

  return { ok: true };
}
