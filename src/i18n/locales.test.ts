import { describe, expect, it } from 'vitest';
import en from './locales/en.json';
import ja from './locales/ja.json';

/** 辞書の葉までのキーと、埋め込む値の名前を列挙する */
function shapeOf(value: unknown, prefix = ''): string[] {
  if (typeof value === 'string') {
    const params = [...value.matchAll(/\{\{(\w+)\}\}/g)].map((match) => match[1]).sort();
    return [`${prefix}(${params.join(',')})`];
  }
  return Object.entries(value as object).flatMap(([key, child]) =>
    shapeOf(child, `${prefix}.${key}`),
  );
}

describe('辞書', () => {
  // t() のキーの型は日本語の辞書から作る。英語の辞書の過不足は、型では検出できない
  it('日本語と英語の辞書は、同じキーと同じ埋め込みの値を持つ', () => {
    expect(shapeOf(en)).toEqual(shapeOf(ja));
  });
});
