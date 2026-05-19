import type { Dictionary } from '../types/dictionary';
import en from '../i18n/locales/en.json';

function emptyValue(value: unknown, key?: string): unknown {
  if (key === '_comment') return undefined;

  if (Array.isArray(value)) {
    return [];
  }

  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      const next = emptyValue(v, k);
      if (next !== undefined) out[k] = next;
    }
    return out;
  }

  if (typeof value === 'boolean') {
    return false;
  }

  if (typeof value === 'number') {
    return 0;
  }

  return '';
}

/**
 * Same shape as en.json but empty strings / empty arrays / false booleans.
 * Used as merge base when PUBLIC_CMS_PROVIDER=sanity so cleared CMS fields do not
 * fall back to locale JSON on the live site.
 */
export function createEmptyDictionary(
  template: Dictionary = en as Dictionary,
): Dictionary {
  return emptyValue(template) as Dictionary;
}
