import { defineConfig } from '@pandacss/dev';

export default defineConfig({
  // トークン、プリセット、コンポーネントのスタイルを @kasegao/dads-ui から取り込む
  designSystem: '@kasegao/dads-ui',
  preflight: true,
  include: ['./src/**/*.{ts,tsx}', './.storybook/**/*.{ts,tsx}'],
  outdir: 'styled-system',
  // トークンにない値とCSSにない値を型エラーにする。生の値は '[40rem]' のように角括弧で囲む
  strictTokens: true,
  strictPropertyValues: true,
});
