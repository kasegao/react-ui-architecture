# View-first React Architecture

Figmaなどでワイヤーフレームを作る工程を、UIの先行実装に置き換える開発の進め方を検証するためのサンプルです。画面のViewを先に実装してStorybookでレビューし、そのViewをそのまま本番のUIとして使います。

題材は、APIキーを管理するコンソールです。一覧の表示と絞り込み、発行、失効ができます。一覧画面は、PCとSPで画面構成を変えています。バックエンドはなく、APIは[MSW](https://mswjs.io/)で代替しています。UIには、デジタル庁デザインシステムの非公式なReact実装である[@kasegao/dads-ui](https://www.npmjs.com/package/@kasegao/dads-ui)を使っています。

## 起動方法

Node.js 22以上とpnpmが必要です。

```sh
pnpm install
pnpm exec playwright install chromium   # テスト用のブラウザー
pnpm dev                                # アプリ: http://localhost:5173
pnpm storybook                          # Storybook: http://localhost:6006
pnpm flow                               # 画面遷移の一覧: http://localhost:6007（Storybookの起動が必要）
```

`pnpm flow` は、Storyを画面遷移のグラフとして一覧する[Storybook Flow](https://github.com/kasegao/storybook-flow)を起動します。npmに公開されるまでは、隣のディレクトリーの `../storybook-flow` を `link:` で参照しています。先に `../storybook-flow` で `pnpm install` と `pnpm build` を実行しておきます。

画面は日本語と英語で表示できます。アプリはブラウザーの言語設定で言語を決め、URLに `?lang=en` を付けると英語になります。Storybookでは、ツールバーの「Language」で切り替えます。

アプリでは、ブラウザー上のMSWがAPIの代わりに応答します。データはメモリー上にあるため、ページを再読み込みすると初期状態に戻ります。

Storybookの「Pages」には、画面ごとに、正常系、読み込み中、エラー、0件などの状態が並びます。StoryはViewModelの値を渡すだけで描画しており、HookもMSWも使いません。ボタンを押すと遷移先のStoryへ移動するため、画面の流れもStorybook上で確認できます。

## ドキュメント

| 資料 | 内容 |
| --- | --- |
| [ARCHITECTURE.md](ARCHITECTURE.md) | 画面の5つの役割、依存のルール、ディレクトリー構成 |
| [docs/design-docs/](docs/design-docs/index.md) | 設計の判断とその理由、このサンプルで検証したいこと |
| [docs/FRONTEND.md](docs/FRONTEND.md) | スタイルとフォントの扱い |
| [docs/TESTING.md](docs/TESTING.md) | 役割ごとのテストの方法とコマンド |
| [docs/WORKFLOW.md](docs/WORKFLOW.md) | 画面を追加・変更する手順 |
| [AGENTS.md](AGENTS.md) | Coding Agent向けの開発ルールと、上の資料への案内 |

## ライセンス

[MIT License](LICENSE)です。
