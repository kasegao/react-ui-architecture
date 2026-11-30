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
    // Reactが値をエスケープするため、i18nextではエスケープしない
    interpolation: { escapeValue: false },
    // 辞書を同梱しているので、同期で初期化する。最初の描画から文言が出る
    initAsync: false,
  });
  return instance;
}

// 言語ごとにインスタンスを分ける。Storybookで言語を切り替えても、副作用なしで描画できる
const instances: Record<Locale, i18n> = { ja: createI18n('ja'), en: createI18n('en') };

/** この中のViewは、`useTranslation()` で指定した言語の文言を得る */
export function I18nProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  return <I18nextProvider i18n={instances[locale]}>{children}</I18nextProvider>;
}
