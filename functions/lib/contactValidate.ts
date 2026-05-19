import type { ContactPayload } from './contactTypes';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function parseContactBody(raw: unknown): ContactPayload | null {
  if (!raw || typeof raw !== 'object') return null;
  const b = raw as Record<string, unknown>;

  const name = typeof b.name === 'string' ? b.name.trim() : '';
  const email = typeof b.email === 'string' ? b.email.trim() : '';
  if (!name || name.length > 200) return null;
  if (!email || !EMAIL_RE.test(email) || email.length > 254) return null;

  const str = (key: string, max: number) => {
    const v = b[key];
    if (v == null || v === '') return undefined;
    if (typeof v !== 'string') return undefined;
    const t = v.trim();
    return t ? t.slice(0, max) : undefined;
  };

  return {
    name,
    email,
    phone: str('phone', 40),
    company: str('company', 200),
    title: str('title', 120),
    industry: str('industry', 120),
    companySize: str('companySize', 80),
    primaryInterest: str('primaryInterest', 120),
    projectTimeline: str('projectTimeline', 80),
    currentSystems: str('currentSystems', 500),
    brief: str('brief', 5000),
    locale: str('locale', 8) ?? 'en',
    website: typeof b.website === 'string' ? b.website : undefined,
    _formStartedAt: typeof b._formStartedAt === 'number' ? b._formStartedAt : undefined,
    turnstileToken:
      typeof b.turnstileToken === 'string'
        ? b.turnstileToken
        : typeof b['cf-turnstile-response'] === 'string'
          ? (b['cf-turnstile-response'] as string)
          : undefined,
  };
}
