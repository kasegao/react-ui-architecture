import 'i18next';
import type ja from './locales/ja.json';

// t() のキーを辞書の型で検査する。存在しないキーは型エラーになる
declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'translation';
    resources: { translation: typeof ja };
  }
}
