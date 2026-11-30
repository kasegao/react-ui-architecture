import { describe, expect, it } from 'vitest';
import en from './locales/en.json';
import ja from './locales/ja.json';

/** Lists the keys down to the leaves, with the names of interpolated values */
function shapeOf(value: unknown, prefix = ''): string[] {
  if (typeof value === 'string') {
    const params = [...value.matchAll(/\{\{(\w+)\}\}/g)].map((match) => match[1]).sort();
    return [`${prefix}(${params.join(',')})`];
  }
  return Object.entries(value as object).flatMap(([key, child]) =>
    shapeOf(child, `${prefix}.${key}`),
  );
}

describe('dictionaries', () => {
  // The key type of t() comes from the Japanese dictionary. Types cannot catch missing or extra keys in the English one
  it('the Japanese and English dictionaries have the same keys and the same interpolated values', () => {
    expect(shapeOf(en)).toEqual(shapeOf(ja));
  });
});
