import type en from '../i18n/locales/en.json';

export type NavLinkConfig = {
  label: string;
  href: string;
};

export type Dictionary = typeof en & {
  navLinks?: NavLinkConfig[];
  hero: (typeof en)['hero'] & {
    titleAccent?: string;
  };
};
