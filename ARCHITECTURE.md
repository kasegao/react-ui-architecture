# アーキテクチャ

コードの構成と依存のルールをまとめた地図です。判断の理由は [docs/design-docs/](docs/design-docs/index.md) にあります。

## 画面の5つの役割

画面を次の5つに分けます。ViewとHookは互いを参照せず、どちらもViewModelの型だけに依存します。

| 役割 | ファイル | 担当 | 依存してよいもの |
| --- | --- | --- | --- |
| ViewModel | `XxxViewModel.ts` | Viewが必要とする状態と操作の型 | なし |
| View | `XxxView.tsx` | ViewModelをPropsとして受け取り、UIを描画する | ViewModel、デザインシステム、共有のUI部品（`XxxParts.tsx`）、`react-i18next` の `useTranslation` |
| Logic | `xxx.logic.ts` | Reactに依存しない純粋関数 | ViewModel、APIの型 |
| Hook | `useXxx.ts` | データ取得、状態管理、副作用。ViewModelを組み立てる | ViewModel、Logic、APIクライアント |
| Page | `XxxPage.tsx` | HookとViewを接続する。ルーターを使う | Hook、View、ルーター |

ViewModelの型の書き方は [docs/design-docs/viewmodel-states.md](docs/design-docs/viewmodel-states.md) にあります。

## 抽象化を増やさないために決めたこと

- ViewのPropsはViewModelそのものです。Pageは`<XxxView {...viewModel} />`と書くだけで、変換する層を挟みません。
- ViewModelは型だけで、クラスやファクトリーを持ちません。
- 状態とチップの色の対応など、見た目だけに関わる対応表はViewに置きます。Logicに置くのは、日付の整形、状態の判定、絞り込み、入力の検証など、表示する内容を決める処理です。
- Hookはルーターを使いません。画面遷移は、Pageがコールバックとして渡します。Hookのテストにルーターの準備が要らなくなります。
- 画面の文言は、Viewが `useTranslation()` で辞書から引きます。ViewModel、Logic、Hookは、文言ではなくコードや値を扱います。理由は [docs/design-docs/i18n.md](docs/design-docs/i18n.md) にあります。
- Viewがデザインシステムのフック（`useModalDialog`、`useId`）を使うことは認めています。禁止するのは、アプリケーション固有の状態と外部への依存です。

## PCとSPで画面構成が違う画面

操作の流れが違う画面は、`desktop/` と `mobile/` にViewModel、View、Hookを分け、共有する型、Logic、Hook、UI部品（`XxxParts.tsx`）を `shared/` に置きます。`desktop/` と `mobile/` は互いをimportしません。操作の流れが同じ画面は分けません。

画面構成は、Pageが `useViewportLayout` で選びます。切り替えの前後で保つ状態は、PageかURLに置きます。

分ける基準と一覧画面での適用は [docs/design-docs/adaptive-layout.md](docs/design-docs/adaptive-layout.md) にあります。

## ディレクトリー構成

```
src/
  api/                 APIの型とクライアント
  mocks/               MSWのハンドラーと初期データ
  app/                 共通レイアウト、画面構成の判定
  i18n/                日本語と英語の辞書、i18nextの初期化、表示する言語の判定
  features/api-keys/
    list/              一覧と失効
      ApiKeyListPage.tsx   Viewportの幅でPC用かSP用を選ぶ
      shared/              PC用とSP用が共有するもの
        apiKeyList.types.ts
        apiKeyList.logic.ts
        useApiKeyItems.ts    取得と絞り込み
        useRevokeApiKey.ts   失効の確認、実行、完了通知
        useApiKeyFilter.ts   絞り込みの条件
        ApiKeyListParts.tsx  共有のUI部品
      desktop/             PC用
        ApiKeyListDesktopViewModel.ts
        ApiKeyListDesktopView.tsx
        ApiKeyListDesktopView.stories.tsx
        useApiKeyListDesktop.ts
      mobile/              SP用（構成はdesktopと同じ）
    create/            発行。PCとSPで共通
      ApiKeyCreateViewModel.ts
      ApiKeyCreateView.tsx
      ApiKeyCreateView.stories.tsx
      apiKeyCreate.logic.ts
      useApiKeyCreate.ts
      ApiKeyCreatePage.tsx
  architecture.test.ts Viewの依存ルールを検査するテスト
  router.tsx
e2e/                   PlaywrightのE2Eテスト
vrt/                   Storyのスクリーンショット比較
flow.config.ts         Storybook Flowの設定
```

## 機械的に検査しているルール

| ルール | 検査 |
| --- | --- |
| `*View.tsx` と `*Parts.tsx` は、Hook、Logic、APIクライアント、ルーターをimportしない | `src/architecture.test.ts` |
| `desktop/` と `mobile/` は互いをimportしない | `src/architecture.test.ts` |
| ViewModel、Logic、Hookは、辞書と翻訳のライブラリーをimportしない | `src/architecture.test.ts` |
| 日本語と英語の辞書は、同じキーと同じ埋め込みの値を持つ | `src/i18n/locales.test.ts` |
| `t()` のキーが辞書にある | `src/i18n/i18next.d.ts`（`pnpm typecheck`） |
| スタイルの値はトークン名で指定する | `panda.config.ts` の `strictTokens` と `strictPropertyValues`（`pnpm typecheck`） |
| ドキュメント内の相対リンクが実在するファイルを指す。`AGENTS.md` は100行以内 | `src/docs.test.ts` |

`src/*.test.ts` は `pnpm test:unit` に含まれます。
