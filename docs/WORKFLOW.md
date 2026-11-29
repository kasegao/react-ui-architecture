# 開発フロー

新しい画面は、次の順に作ります。

1. **ViewModelの型を書く。** 画面が取り得る状態と、利用者ができる操作を列挙します。この型が画面仕様の最初の版になります。PCとSPで操作の流れが違う画面では、ViewModelを別々に書きます。
2. **ViewとStoriesを書く。** 状態ごとにStoryを作り、Storybookでレビューします。この工程がワイヤーフレームの作成に当たります。APIもHookもまだ要りません。ほかの画面や状態へ進む操作には遷移先のStoryを指定し、ボタンを押して画面の流れをたどれるようにします。書き方は「Story間のリンク」にあります。
3. **Logicとそのテストを書く。** APIのデータからViewModelの値を作る処理や、入力の検証を純粋関数にします。
4. **Hookとそのテストを書く。** MSWのハンドラーを用意し、ViewModelがどう遷移するかをテストで確かめます。
5. **Pageで接続し、ルートに追加する。**
6. **E2Eテストを書く。** 画面をまたぐ主要な操作を確かめます。

ViewModelの型が決まれば、2と、3〜4は互いに依存しないため、別の担当者やCoding Agentが並行して進められます。

レビューで画面の状態が増減したときは、ViewModelの型を先に変えます。対応が必要なView、Story、Hookは型エラーになるため、直す箇所が分かります。

Coding Agentに作業を任せるときは、工程ごとに、変更してよいファイルと完了の条件を次のように指定できます。

| 工程 | 変更するファイル | 完了の条件 |
| --- | --- | --- |
| View | `XxxView.tsx`、`XxxView.stories.tsx` | `pnpm typecheck`、`pnpm test:storybook`、`pnpm test:unit`（依存ルール）が通る |
| Logic | `xxx.logic.ts`、`xxx.logic.test.ts` | `pnpm test:unit`が通る |
| Hook | `useXxx.ts`、`useXxx.test.tsx` | `pnpm typecheck`、`pnpm test:unit`が通る |

## Story間のリンク

状態だけを表すStoryでは、表示するStoryが変わる操作のコールバックに、`@kasegao/storybook-flow/link`の`linkTo('タイトル', 'Story名')`を渡します。例えば、PC用の一覧のStoryで「APIキーを発行」を押すと、発行画面の「Editing」のStoryへ移動します。

- 遷移先には、操作の結果として表示される状態のStoryを選びます。「送信中」のように自動で次へ進む状態は経由しません。確認ダイアログで「失効する」を押すと、「失効の完了通知」へ移動します。
- SPの幅で確認するStoryからは、SPの幅で確認するStoryへ移動させます。
- 絞り込みの入力のように、同じStoryの中で値を変える操作には`fn()`を渡します。
- そのStoryの表示で押せない操作には、`linkTo`ではなく`fn()`を渡します。ダイアログの後ろにあるボタンや、その状態では表示されないボタンが当たります。
- 名前が「Interact: 」で始まるStoryには、`linkTo`ではなく`fn()`を渡します。`play`関数がボタンを押すため、`linkTo`を渡すと、Storybookで開いた直後に別のStoryへ移動します。
- `linkTo`の引数は文字列リテラルで書きます。遷移先のStoryがあることを、`src/storyLinks.test.ts`が検査します。

## 変更後に実行するコマンド

| 変更 | コマンド |
| --- | --- |
| すべての変更 | `pnpm typecheck`、`pnpm test` |
| Viewの表示を変えた | `pnpm test:vrt` |
| 画面をまたぐ動作を変えた | `pnpm test:e2e` |

それぞれのテストの内容は [TESTING.md](TESTING.md) にあります。
