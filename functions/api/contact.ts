/**
 * POST /api/contact — business inquiry form (Cloudflare Pages Function).
 * Settings from Sanity; optional CMS archive + Resend email.
 */
import { sendContactEmail } from '../lib/contactEmail';
import { createContactSubmission, fetchContactFormSettings } from '../lib/contactSanity';
import {
  checkHoneypot,
  checkSubmitTiming,
  turnstileRequired,
  verifyTurnstile,
} from '../lib/contactSpam';
import type { EmailDeliveryStatus } from '../lib/contactTypes';
import { resolveRecipientEmails } from '../lib/contactRecipients';
import { parseContactBody } from '../lib/contactValidate';

interface Env {
  RESEND_API_KEY?: string;
  CONTACT_FROM_EMAIL?: string;
  PUBLIC_SANITY_PROJECT_ID?: string;
  PUBLIC_SANITY_DATASET?: string;
  SANITY_API_READ_TOKEN?: string;
  SANITY_API_WRITE_TOKEN?: string;
  SANITY_API_PREVIEW_TOKEN?: string;
  TURNSTILE_SECRET_KEY?: string;
  PUBLIC_TURNSTILE_SITE_KEY?: string;
  CONTACT_FALLBACK_RECIPIENT?: string;
}

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

export const onRequestPost: PagesFunction<Env> = async (context) => {
  const { request, env } = context;

  const contentType = request.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json')) {
    return json({ ok: false, error: 'invalid_content_type' }, 415);
  }

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return json({ ok: false, error: 'invalid_json' }, 400);
  }

  const payload = parseContactBody(raw);
  if (!payload) {
    return json({ ok: false, error: 'validation' }, 400);
  }

  const locale = payload.locale ?? 'en';
  const fetched = await fetchContactFormSettings(locale, env);
  const fallbackRecipients = resolveRecipientEmails(null, env.CONTACT_FALLBACK_RECIPIENT);
  const settings = fetched ?? {
    saveToCms: true,
    sendEmail: fallbackRecipients.length > 0,
    recipientEmails: fallbackRecipients,
    subjectPrefix: 'DCX Business Inquiry',
    honeypotEnabled: true,
    turnstileEnabled: true,
    minSubmitSeconds: 3,
  };

  const recipientEmails = resolveRecipientEmails(settings, env.CONTACT_FALLBACK_RECIPIENT);

  const saveToCms = settings.saveToCms !== false;
  const sendEmail = settings.sendEmail !== false;
  const hasWriteToken = Boolean(
    env.SANITY_API_WRITE_TOKEN?.trim() || env.SANITY_API_PREVIEW_TOKEN?.trim(),
  );
  const hasResend = Boolean(env.RESEND_API_KEY?.trim() && env.CONTACT_FROM_EMAIL?.trim());

  if (!saveToCms && !sendEmail) {
    return json({ ok: false, error: 'not_configured' }, 503);
  }

  if (saveToCms && !hasWriteToken) {
    return json({ ok: false, error: 'cms_not_configured' }, 503);
  }

  if (sendEmail && !recipientEmails.length) {
    return json({ ok: false, error: 'not_configured' }, 503);
  }

  const honeypot = checkHoneypot(payload, settings);
  if (!honeypot.ok) {
    return json({ ok: false, error: 'spam', reason: honeypot.reason }, 400);
  }

  const timing = checkSubmitTiming(payload, settings);
  if (!timing.ok) {
    return json({ ok: false, error: 'spam', reason: timing.reason }, 400);
  }

  const needsTurnstile = turnstileRequired(settings, env);
  if (needsTurnstile) {
    const ip = request.headers.get('cf-connecting-ip') ?? undefined;
    const valid = await verifyTurnstile(payload.turnstileToken, ip, env.TURNSTILE_SECRET_KEY);
    if (!valid) {
      return json({ ok: false, error: 'spam', reason: 'turnstile' }, 400);
    }
  }

  let emailStatus: EmailDeliveryStatus = sendEmail ? 'failed' : 'skipped';
  let emailSent = false;

  if (sendEmail && hasResend) {
    const sent = await sendContactEmail({
      apiKey: env.RESEND_API_KEY!.trim(),
      from: env.CONTACT_FROM_EMAIL!.trim(),
      to: recipientEmails,
      subjectPrefix: settings.subjectPrefix ?? 'DCX Business Inquiry',
      payload,
    });

    if (sent.ok) {
      emailSent = true;
      emailStatus = 'sent';
    } else {
      console.error('Resend error', sent.status, sent.message);
      emailStatus = 'failed';
    }
  } else if (sendEmail) {
    emailStatus = 'skipped';
  }

  let cmsSaved = false;
  if (saveToCms) {
    const saved = await createContactSubmission(payload, emailStatus, env);
    if (saved.ok) {
      cmsSaved = true;
    } else {
      console.error('Sanity submission error', saved.message);
    }
  }

  if (saveToCms && !cmsSaved && !(sendEmail && emailSent)) {
    return json({ ok: false, error: 'save_failed' }, 502);
  }

  if (sendEmail && !emailSent && !(saveToCms && cmsSaved)) {
    return json({ ok: false, error: 'send_failed' }, 502);
  }

  if (sendEmail && !emailSent && cmsSaved) {
    return json({ ok: true, warning: 'email_failed', saved: true, emailed: false });
  }

  return json({ ok: true, saved: cmsSaved, emailed: emailSent });
};
