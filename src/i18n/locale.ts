export const locales = ['ja', 'en'] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'ja';

export const isLocale = (value: unknown): value is Locale =>
  locales.some((locale) => locale === value);

/**
 * Decides the display language. `lang` in the URL wins; otherwise the browser's language settings are used.
 * Falls back to English when neither gives a supported language.
 */
export function detectLocale(search: string, languages: readonly string[]): Locale {
  const param = new URLSearchParams(search).get('lang');
  if (isLocale(param)) return param;
  for (const language of languages) {
    const primary = language.split('-')[0]?.toLowerCase();
    if (isLocale(primary)) return primary;
  }
  return 'en';
}
