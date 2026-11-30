import { describe, expect, it } from 'vitest';
import { detectLocale } from './locale';

describe('detectLocale', () => {
  it('prefers lang in the URL', () => {
    expect(detectLocale('?lang=en', ['ja-JP'])).toBe('en');
  });

  it('picks the first supported language from the browser settings when there is no lang', () => {
    expect(detectLocale('', ['fr-FR', 'ja-JP', 'en-US'])).toBe('ja');
    expect(detectLocale('', ['en-GB'])).toBe('en');
  });

  it('ignores an unsupported lang', () => {
    expect(detectLocale('?lang=fr', ['ja'])).toBe('ja');
  });

  it('falls back to English when no language is supported', () => {
    expect(detectLocale('', ['fr-FR'])).toBe('en');
  });
});
