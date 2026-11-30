import { globSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const forbiddenInView: { pattern: RegExp; reason: string }[] = [
  { pattern: /^@tanstack\//, reason: 'routing and data fetching belong to Pages and Hooks' },
  { pattern: /^msw/, reason: 'Views do not call the API' },
  { pattern: /\/api\//, reason: 'Views do not call the API' },
  { pattern: /\/mocks\//, reason: 'Views do not call the API' },
  { pattern: /\/use[A-Z]\w*$/, reason: 'Hooks and Views are connected by the Page' },
  { pattern: /\.logic$/, reason: 'Logic is called from Hooks' },
  { pattern: /Page$/, reason: 'Pages use Views, not the other way around' },
];

describe('View dependencies', () => {
  // UI parts shared by Views (*Parts.tsx) follow the same rules as Views
  const viewFiles = globSync(['src/**/*View.tsx', 'src/**/*Parts.tsx']);

  it('finds View files', () => {
    expect(viewFiles.length).toBeGreaterThan(0);
  });

  it.each(viewFiles)('%s does not import Hooks, Logic, the API or the router', (file) => {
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

describe('dependencies on text', () => {
  // Only Views turn things into text. ViewModels, Logic and Hooks deal in codes, not text
  const files = globSync([
    'src/features/**/*ViewModel.ts',
    'src/features/**/*.types.ts',
    'src/features/**/*.logic.ts',
    'src/features/**/use*.ts',
  ]);

  it('finds ViewModel, Logic and Hook files', () => {
    expect(files.length).toBeGreaterThan(0);
  });

  it.each(files)('%s does not import the dictionaries or the translation library', (file) => {
    expect(readFileSync(file, 'utf8')).not.toMatch(
      /from\s+'([^']*\/i18n(\/[^']*)?|i18next|react-i18next)'/,
    );
  });
});

describe('dependencies between desktop and mobile', () => {
  const layouts = [
    { name: 'desktop', other: 'mobile' },
    { name: 'mobile', other: 'desktop' },
  ];

  it.each(layouts)('$name/ does not import $other/', ({ name, other }) => {
    const files = globSync(`src/**/${name}/*.{ts,tsx}`);
    expect(files.length).toBeGreaterThan(0);

    const violations = files.filter((file) =>
      new RegExp(`from\\s+'[^']*/${other}/`).test(readFileSync(file, 'utf8')),
    );
    expect(violations).toEqual([]);
  });
});
