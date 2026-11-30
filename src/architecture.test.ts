import { globSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const forbiddenInView: { pattern: RegExp; reason: string }[] = [
  { pattern: /^@tanstack\//, reason: 'ルーターやデータ取得はPageとHookが担当する' },
  { pattern: /^msw/, reason: 'ViewはAPIを呼ばない' },
  { pattern: /\/api\//, reason: 'ViewはAPIを呼ばない' },
  { pattern: /\/mocks\//, reason: 'ViewはAPIを呼ばない' },
  { pattern: /\/use[A-Z]\w*$/, reason: 'HookとViewはPageで接続する' },
  { pattern: /\.logic$/, reason: 'LogicはHookから呼ぶ' },
  { pattern: /Page$/, reason: 'PageがViewを使う' },
];

describe('Viewの依存', () => {
  // 複数のViewが共有するUI部品（*Parts.tsx）にも、Viewと同じルールを適用する
  const viewFiles = globSync(['src/**/*View.tsx', 'src/**/*Parts.tsx']);

  it('Viewのファイルが見つかる', () => {
    expect(viewFiles.length).toBeGreaterThan(0);
  });

  it.each(viewFiles)('%s はHook・Logic・API・ルーターをimportしない', (file) => {
    const source = readFileSync(file, 'utf8');
    const imports = [...source.matchAll(/from\s+'([^']+)'/g)].map((match) => match[1] ?? '');
    const violations = imports.flatMap((specifier) =>
      forbiddenInView
        .filter(({ pattern }) => pattern.test(specifier))
        .map(({ reason }) => `${specifier}: ${reason}`),
    );
    expect(violations).toEqual([]);
  });
});

describe('文言の依存', () => {
  // 文言にするのはViewだけ。ViewModel、Logic、Hookは、文言ではなくコードを扱う
  const files = globSync([
    'src/features/**/*ViewModel.ts',
    'src/features/**/*.types.ts',
    'src/features/**/*.logic.ts',
    'src/features/**/use*.ts',
  ]);

  it('ViewModel、Logic、Hookのファイルが見つかる', () => {
    expect(files.length).toBeGreaterThan(0);
  });

  it.each(files)('%s は辞書と翻訳のライブラリーをimportしない', (file) => {
    expect(readFileSync(file, 'utf8')).not.toMatch(
      /from\s+'([^']*\/i18n(\/[^']*)?|i18next|react-i18next)'/,
    );
  });
});

describe('PC用とSP用の実装の依存', () => {
  const layouts = [
    { name: 'desktop', other: 'mobile' },
    { name: 'mobile', other: 'desktop' },
  ];

  it.each(layouts)('$name/ は $other/ をimportしない', ({ name, other }) => {
    const files = globSync(`src/**/${name}/*.{ts,tsx}`);
    expect(files.length).toBeGreaterThan(0);

    const violations = files.filter((file) =>
      new RegExp(`from\\s+'[^']*/${other}/`).test(readFileSync(file, 'utf8')),
    );
    expect(violations).toEqual([]);
  });
});
