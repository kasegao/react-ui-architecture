import { createInstance, type i18n } from 'i18next';
import type { ReactNode } from 'react';
import { I18nextProvider, initReactI18next } from 'react-i18next';
import type { Locale } from './locale';
import en from './locales/en.json';
import ja from './locales/ja.json';

const resources: Record<Locale, typeof ja> = { ja, en };

function createI18n(locale: Locale): i18n {
  const instance = createInstance();
  void instance.use(initReactI18next).init({
    lng: locale,
    resources: { [locale]: { translation: resources[locale] } },
    // React escapes values, so i18next does not need to
    interpolation: { escapeValue: false },
    // The dictionaries are bundled, so initialize synchronously. Text is there from the first render
    initAsync: false,
  });
  return instance;
}

// One instance per language. Switching the language in Storybook then renders without side effects
const instances: Record<Locale, i18n> = { ja: createI18n('ja'), en: createI18n('en') };

/** Views inside get text in the given language from `useTranslation()` */
export function I18nProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  return <I18nextProvider i18n={instances[locale]}>{children}</I18nextProvider>;
}
