# テスト方法

役割ごとに、テストの方法を分けています。

| 対象 | 方法 | コマンド |
| --- | --- | --- |
| Logic | Vitestで純粋関数をテストする | `pnpm test:unit` |
| Hook | Vitestで`renderHook`を使い、状態遷移をテストする。APIはMSWで代替する | `pnpm test:unit` |
| View | Storybookの各Storyを実ブラウザーで描画し、`play`関数とアクセシビリティ検査を実行する | `pnpm test:storybook` |
| View | 各Storyのスクリーンショットを基準画像と比較する | `pnpm test:vrt` |
| アプリ全体 | Playwrightで、MSWを使って動くアプリを操作する | `pnpm test:e2e` |

`pnpm test`は、`test:unit`と`test:storybook`をまとめて実行します。`pnpm typecheck`で型を検査できます。

`shared/`のHookは、PC用かSP用かに関係なく、単独でテストします。`useApiKeyListDesktop`と`useApiKeyListMobile`のテストでは、それぞれのViewModelに固有の遷移を確かめます。SP用であれば、キーを選ぶと`screen.type`が`detail`になることなどです。

Hookのテストは、ViewModelの値だけを検証します。例えば失効の操作では、`revokeDialog.type`が`confirming`、`submitting`、`closed`の順に変わり、行の状態が`revoked`になることを確かめます。DOMを描画しないため、Viewの変更の影響を受けません。

Viewのテストでは、Storyに渡したコールバックが、操作に応じて正しい引数で呼ばれることを確かめます。操作を伴うStoryは、名前を「Interact: 」で始めています。状態だけを表すStoryには、ほかのStoryへ移動する`linkTo`をコールバックとして渡しています。操作を伴うStoryでは、これを`fn()`に差し替えます。

スクリーンショットの比較は、`play`関数を持たないStoryを対象にします。`mobile`タグを付けたStoryは幅390px、それ以外のStoryは幅1280pxで描画します。基準画像は`vrt/__screenshots__/`にあります。macOSで生成したため、ほかのOSではフォントの描画の違いで差分が出ます。意図した変更で表示が変わったときや、別のOSで使い始めるときは、`pnpm test:vrt:update`で基準画像を更新します。

E2Eテストは、PCの幅で実行する`desktop`と、SPの幅で実行する`mobile`の2つのプロジェクトに分けています。ファイル名が`.mobile.spec.ts`で終わるテストを`mobile`で実行します。幅を変えたときに絞り込みの条件と表示中のキーが保たれることも、ここで確かめます。

`src/architecture.test.ts`は、`*View.tsx`と`*Parts.tsx`がHook、Logic、APIクライアント、ルーターをimportしていないことを検査します。`desktop/`と`mobile/`が互いをimportしていないことも検査します。`pnpm test:unit`に含まれます。

`src/storyLinks.test.ts`は、Storyに書いた`linkTo`の遷移先があることを検査します。`linkTo`は遷移先のStoryがなくてもエラーにならないため、タイトルやStory名を変えたときのリンク切れをこのテストで検出します。これも`pnpm test:unit`に含まれます。
