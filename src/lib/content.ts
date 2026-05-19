/**
 * Site-wide copy — Sanity CMS when configured; en.json for local/seed only.
 */
import type { Lang } from '../i18n/ui';
import type { Dictionary } from '../types/dictionary';
import { createEmptyDictionary } from './emptyDictionary';
import { fetchSiteContentFromSanity } from './sanity/siteContent';
import { isSanityConfigured } from './sanity/config';
import en from '../i18n/locales/en.json';

const staticDictionary = en as Dictionary;
const emptyDictionary = createEmptyDictionary(staticDictionary);

function useSanityContent(): boolean {
  return import.meta.env.PUBLIC_CMS_PROVIDER === 'sanity' && isSanityConfigured;
}

/** Full locale JSON (local CMS mode or seeds). */
export function getStaticDictionary(_lang: Lang = 'en'): Dictionary {
  return staticDictionary;
}

/** Empty-shaped dictionary (Sanity runtime — no en.json text fallbacks). */
export function getEmptyDictionary(): Dictionary {
  return emptyDictionary;
}

/**
 * Load UI copy from Sanity only (empty base). Cleared CMS fields stay empty on site.
 * Falls back to en.json only when PUBLIC_CMS_PROVIDER is not sanity.
 */
export async function loadSiteContent(_lang: Lang = 'en'): Promise<Dictionary> {
  if (!useSanityContent()) {
    return staticDictionary;
  }

  try {
    const fromCms = await fetchSiteContentFromSanity(_lang, emptyDictionary);
    return fromCms ?? emptyDictionary;
  } catch (error) {
    console.warn('[loadSiteContent] Sanity fetch failed; using empty dictionary (no JSON fallback).', error);
    return emptyDictionary;
  }
}
