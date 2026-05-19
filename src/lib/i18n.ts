import type { Lang } from '../i18n/ui';
import type { Dictionary } from '../types/dictionary';
import { getStaticDictionary, loadSiteContent } from './content';

export type { Dictionary };

/** @deprecated Prefer `loadSiteContent` for CMS-aware copy */
export function getDictionary(lang: Lang): Dictionary {
  return getStaticDictionary(lang);
}

export { loadSiteContent, getStaticDictionary };

export function t(lang: Lang) {
  return getStaticDictionary(lang);
}
