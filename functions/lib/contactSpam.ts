import type { ContactFormSettings, ContactPayload } from './contactTypes';

export type SpamCheckResult = { ok: true } | { ok: false; reason: 'honeypot' | 'timing' | 'turnstile' };

export function checkHoneypot(payload: ContactPayload, settings: ContactFormSettings): SpamCheckResult {
  if (settings.honeypotEnabled === false) return { ok: true };
  const trap = (payload.website ?? '').trim();
  if (trap.length > 0) return { ok: false, reason: 'honeypot' };
  return { ok: true };
}

export function checkSubmitTiming(payload: ContactPayload, settings: ContactFormSettings): SpamCheckResult {
  const minSeconds = settings.minSubmitSeconds ?? 3;
  if (minSeconds <= 0) return { ok: true };

  const started = payload._formStartedAt;
  if (typeof started !== 'number' || !Number.isFinite(started)) {
    return { ok: false, reason: 'timing' };
  }

  const elapsed = (Date.now() - started) / 1000;
  if (elapsed < minSeconds) return { ok: false, reason: 'timing' };
  return { ok: true };
}

export async function verifyTurnstile(
  token: string | undefined,
  remoteIp: string | undefined,
  secretKey: string | undefined,
): Promise<boolean> {
  if (!secretKey) return true;
  if (!token?.trim()) return false;

  const body = new URLSearchParams({
    secret: secretKey,
    response: token,
  });
  if (remoteIp) body.set('remoteip', remoteIp);

  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });

  if (!res.ok) return false;
  const data = (await res.json()) as { success?: boolean };
  return Boolean(data.success);
}

export function turnstileRequired(
  settings: ContactFormSettings,
  env: { TURNSTILE_SECRET_KEY?: string; PUBLIC_TURNSTILE_SITE_KEY?: string },
): boolean {
  return (
    settings.turnstileEnabled !== false &&
    Boolean(env.TURNSTILE_SECRET_KEY?.trim()) &&
    Boolean(env.PUBLIC_TURNSTILE_SITE_KEY?.trim())
  );
}
