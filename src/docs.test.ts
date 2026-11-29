import { existsSync, globSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const docFiles = globSync(['*.md', 'docs/**/*.md']);

describe('ドキュメント', () => {
  it.each(docFiles)('%s の相対リンクは実在するファイルを指す', (file) => {
    const source = readFileSync(file, 'utf8');
    const broken = [...source.matchAll(/\]\(([^)\s]+)\)/g)]
      .map((match) => match[1] ?? '')
      .filter((link) => !/^([a-z]+:|#)/.test(link))
      .filter((link) => !existsSync(path.join(path.dirname(file), link.replace(/#.*$/, ''))));
    expect(broken).toEqual([]);
  });

  it('AGENTS.md は目次として100行以内に保つ', () => {
    expect(readFileSync('AGENTS.md', 'utf8').split('\n').length).toBeLessThanOrEqual(100);
  });

  it('docs/ のすべての資料に AGENTS.md からたどれる', () => {
    const agents = readFileSync('AGENTS.md', 'utf8');
    const unlisted = globSync('docs/**/*.md').filter(
      (file) => !file.endsWith('index.md') && !agents.includes(`(${file})`),
    );
    expect(unlisted).toEqual([]);
  });
});
