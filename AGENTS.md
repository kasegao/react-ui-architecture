# AGENTS.md

Viewを先に実装してStorybookでレビューする開発の進め方を検証するサンプルです。題材は、APIキーを管理するコンソールです。

このファイルは目次です。詳しい内容は、下の表から必要な資料だけを読みます。

## 資料の場所

| 知りたいこと | 資料 |
| --- | --- |
| 画面の5つの役割、依存のルール、ディレクトリー構成 | [ARCHITECTURE.md](ARCHITECTURE.md) |
| 画面を追加・変更する手順、工程ごとの変更ファイルと完了の条件、Story間のリンクの書き方 | [docs/WORKFLOW.md](docs/WORKFLOW.md) |
| テストの種類、対象、コマンド | [docs/TESTING.md](docs/TESTING.md) |
| スタイルとフォントの扱い | [docs/FRONTEND.md](docs/FRONTEND.md) |
| ViewModelの型の書き方 | [docs/design-docs/viewmodel-states.md](docs/design-docs/viewmodel-states.md) |
| PCとSPで画面を分ける基準 | [docs/design-docs/adaptive-layout.md](docs/design-docs/adaptive-layout.md) |
| 文言と多言語対応の扱い | [docs/design-docs/i18n.md](docs/design-docs/i18n.md) |
| このサンプルで検証したいこと | [docs/design-docs/core-beliefs.md](docs/design-docs/core-beliefs.md) |
| 起動方法 | [README.md](README.md) |

## 必ず守るルール

- 画面は `XxxViewModel.ts`、`XxxView.tsx`、`xxx.logic.ts`、`useXxx.ts`、`XxxPage.tsx` に分けます。
- 画面を追加・変更するときは、ViewModelの型を先に変えます。
- `*View.tsx` と `*Parts.tsx` は、ViewModel、`@kasegao/dads-ui`、同じ画面の `*Parts.tsx`、`react-i18next` の `useTranslation` だけに依存させます。Hook、Logic、APIクライアント、ルーターをimportしません。
- PCとSPで操作の流れが違う画面は `desktop/`、`mobile/`、`shared/` に分けます。`desktop/` と `mobile/` は互いをimportしません。操作の流れが同じ画面は分けません。
- 画面構成は、Pageが `useViewportLayout` で選びます。切り替えの前後で保つ状態は、PageかURLに置きます。
- 画面の文言は `src/i18n/locales/` のJSONに置き、Viewが `useTranslation()` で引きます。ViewModel、Logic、Hookは、文言ではなくコードや値を扱います。文言を足すときは、`ja.json` と `en.json` の両方に足します。
- スタイルは、Viewと同じファイルにトークン名で書きます。トークンにない値は `'[40rem]'` のように角括弧で囲みます。CSSファイルは追加しません。
- ViewModelの状態を増やしたら、対応するStoryを追加します。Storyのタイトルと名前は英語で書きます。SPの幅で確認するStoryには、`mobile` タグと `globals.viewport` を付けます。
- 状態だけを表すStoryでは、表示するStoryが変わる操作のコールバックに `@kasegao/storybook-flow/link` の `linkTo` で遷移先を指定します。そのStoryの表示で押せない操作と、名前が「Interact: 」で始まるStoryには `fn()` を渡します。
- パッケージのバージョンは完全指定にします。

## 変更後に実行するコマンド

- 常に: `pnpm typecheck` と `pnpm test`
- Viewの表示を変えたとき: `pnpm test:vrt`
- 画面をまたぐ動作を変えたとき: `pnpm test:e2e`

## ドキュメントの保守

- 設計やルールを変えたら、同じ変更の中で該当する資料を直します。リポジトリーにない決定は、次の作業者には見えません。
- このファイルには詳細を書きません。資料を足したら、上の表に1行足します。100行を超えないようにします。
- 文書で守りきれないルールは、`src/architecture.test.ts` のようなテストにします。
- 相対リンクの切れと、このファイルの行数は `src/docs.test.ts` が検査します。
