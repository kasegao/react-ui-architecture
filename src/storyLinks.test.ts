import { globSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// linkToは、遷移先のStoryがなくてもエラーにならない。
// StoryのタイトルやStory名を変えたときにリンクが切れたことを、ここで検出する
describe('Story間のリンク', () => {
  const sources = globSync('src/**/*.stories.tsx').map((file) => ({
    file,
    source: readFileSync(file, 'utf8'),
  }));

  const stories = new Set(
    sources.flatMap(({ source }) => {
      const title = /title: '([^']+)'/.exec(source)?.[1] ?? '';
      return [...source.matchAll(/name: '([^']+)'/g)].map((match) => `${title} / ${match[1]}`);
    }),
  );

  const links = sources.flatMap(({ file, source }) =>
    [...source.matchAll(/linkTo\(\s*'([^']+)',\s*'([^']+)',?\s*\)/g)].map((match) => ({
      file,
      target: `${match[1]} / ${match[2]}`,
    })),
  );

  it('リンクが見つかる', () => {
    expect(links.length).toBeGreaterThan(0);
  });

  // 文字列リテラル以外を渡すと、このテストで遷移先を検査できない
  it.each(sources)('$file はlinkToにタイトルとStory名を文字列リテラルで渡す', ({ file, source }) => {
    const calls = source.match(/linkTo\(/g)?.length ?? 0;
    expect(links.filter((link) => link.file === file)).toHaveLength(calls);
  });

  it.each(links)('$file のリンク先「$target」がある', ({ target }) => {
    expect(stories).toContain(target);
  });
});
