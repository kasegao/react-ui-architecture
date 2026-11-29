# フロントエンドの実装

UIには、デジタル庁デザインシステムの非公式なReact実装である[@kasegao/dads-ui](https://www.npmjs.com/package/@kasegao/dads-ui)を使います。Viewが依存してよいものは [ARCHITECTURE.md](../ARCHITECTURE.md) にあります。

## スタイル

スタイルには[Panda CSS](https://panda-css.com/)を使います。`panda.config.ts`で`designSystem: '@kasegao/dads-ui'`を指定し、トークンとコンポーネントのスタイルをデザインシステムから取り込んでいます。

Viewのスタイルは、Viewと同じファイルに書きます。

- 並べ方や余白などのレイアウトには、`@kasegao/dads-ui/patterns`の`stack`や`flex`を使います。
- それ以外の指定には、`@kasegao/dads-ui/css`の`css`を使います。
- 余白、色、文字のスタイルは、`gap: '24'`、`color: 'solid-gray.700'`、`textStyle: 'std-18B-160'`のようにトークン名で指定します。`panda.config.ts`で`strictTokens`と`strictPropertyValues`を有効にしているため、存在しないトークン名やCSSにない値は型エラーになります。
- トークンにない値は、`maxWidth: '[40rem]'`のように角括弧で囲みます。

この検査に使う型は、`pnpm install`の後に実行される`panda codegen`が`styled-system/`に生成します。`styled-system/`はGitの管理対象から外しています。

`body`の文字や背景色は、デザインシステムが定義しています。アプリ側の`panda.config.ts`で`globalCss`の`body`を指定すると、デザインシステムの`body`の指定がすべて置き換わるため、指定していません。

CSSファイルは追加しません。

## フォント

フォントは、[Fontsource](https://fontsource.org/)のNoto Sans JPとNoto Sans Monoを`src/app/fonts.ts`で読み込み、アプリに同梱しています。アプリ、Storybook、テストのいずれも、外部のフォント配信サービスに通信しません。
