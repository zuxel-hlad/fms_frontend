export const locales = ['uk-UA', 'en-US'] as const;

export type Locale = (typeof locales)[number];

export const DEFAULT_LOCALE: Locale = 'uk-UA';

export function isLocale(value: unknown): value is Locale {
  return locales.includes(value as Locale);
}
