import { describe, expect, it } from 'vitest';
import { detectLocale } from './locale';

describe('detectLocale', () => {
  it('URLのlangを優先する', () => {
    expect(detectLocale('?lang=en', ['ja-JP'])).toBe('en');
  });

  it('langがなければ、ブラウザーの言語設定の先頭から、対応する言語を選ぶ', () => {
    expect(detectLocale('', ['fr-FR', 'ja-JP', 'en-US'])).toBe('ja');
    expect(detectLocale('', ['en-GB'])).toBe('en');
  });

  it('対応していないlangは無視する', () => {
    expect(detectLocale('?lang=fr', ['ja'])).toBe('ja');
  });

  it('対応する言語がなければ英語にする', () => {
    expect(detectLocale('', ['fr-FR'])).toBe('en');
  });
});
