export const locales = ['ja', 'en'] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'ja';

export const isLocale = (value: unknown): value is Locale =>
  locales.some((locale) => locale === value);

/**
 * 表示する言語を決める。URLの `lang` を優先し、なければブラウザーの言語設定から選ぶ。
 * どちらにも対応する言語がなければ、英語にする。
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
