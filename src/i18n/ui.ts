export const defaultLang = 'en' as const;

export type Lang = typeof defaultLang;

export function getLangFromUrl(_url?: URL): Lang {
  return defaultLang;
}

/** English-only site — paths are never prefixed with a locale */
export function useTranslatedPath(_lang: Lang = defaultLang) {
  return function translatePath(path: string) {
    return path.startsWith('/') ? path : `/${path}`;
  };
}
