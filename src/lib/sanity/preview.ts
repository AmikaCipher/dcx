import { sanityPreviewSecret } from './config';

export const PREVIEW_COOKIE = 'sanity-preview';

export function isValidPreviewSecret(secret: string | null): boolean {
  if (!sanityPreviewSecret) return false;
  return secret === sanityPreviewSecret;
}

export function isPreviewRequest(cookies: { get: (name: string) => { value: string } | undefined }): boolean {
  return cookies.get(PREVIEW_COOKIE)?.value === '1';
}
