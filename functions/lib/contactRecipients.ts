import type { ContactFormSettings } from './contactTypes';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(value: string): boolean {
  return EMAIL_RE.test(value.trim());
}

/** Split comma/semicolon/space-separated env string into unique valid emails. */
export function parseEmailList(raw: string | undefined): string[] {
  if (!raw?.trim()) return [];
  const parts = raw.split(/[,;]+/).flatMap((chunk) => chunk.split(/\s+/));
  return uniqueEmails(parts);
}

export function uniqueEmails(emails: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const email of emails) {
    const t = email.trim().toLowerCase();
    if (!t || !EMAIL_RE.test(t) || seen.has(t)) continue;
    seen.add(t);
    out.push(email.trim());
  }
  return out;
}

/** CMS settings (array + legacy single field) or env fallback string. */
export function resolveRecipientEmails(
  settings: ContactFormSettings | null | undefined,
  fallbackRaw?: string,
): string[] {
  const fromList = uniqueEmails(
    (settings?.recipientEmails ?? [])
      .filter((e): e is string => typeof e === 'string')
      .map((e) => e.trim())
      .filter(Boolean),
  );

  if (fromList.length) return fromList;

  const legacy = settings?.recipientEmail?.trim();
  if (legacy && isValidEmail(legacy)) return [legacy];

  return parseEmailList(fallbackRaw);
}
