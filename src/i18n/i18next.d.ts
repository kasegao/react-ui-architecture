import 'i18next';
import type ja from './locales/ja.json';

// Check the keys of t() against the dictionary type. A missing key is a type error
declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'translation';
    resources: { translation: typeof ja };
  }
}
