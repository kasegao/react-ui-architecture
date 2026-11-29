# PCとSPで画面構成を分ける

PCとSPでは、画面の幅だけでなく、入力手段や一度に見せられる情報量も違います。操作の流れが違う画面は、ViewとViewModelをPC用とSP用に分けます。データの取得や更新、絞り込みなどの処理はHookとLogicに切り出し、両方のViewModelから使います。

一覧画面は、次のように分けています。

| | PC | SP |
| --- | --- | --- |
| 一覧 | 8つの項目をすべて表に並べる | 名前、キー、状態だけを並べ、キーを選ぶと詳細へ進む |
| 失効 | 一覧を表示したまま、行のボタンから失効する | 詳細へ進んでから失効する |

この違いは、ViewModelの型に表れます。PC用は、`content`が`ready`のときに`rows`と`onRevoke(id)`を持ちます。SP用は、`screen`に`list`と`detail`があり、`list`が`onOpen(id)`を、`detail`が`onBack`と`onRevoke`を持ちます。

```text
ApiKeyListDesktopView         ApiKeyListMobileView
         │                             │
ApiKeyListDesktopViewModel    ApiKeyListMobileViewModel
         │                             │
useApiKeyListDesktop          useApiKeyListMobile
         └──────────────┬──────────────┘
  useApiKeyItems、useRevokeApiKey、useApiKeyFilter
  apiKeyList.logic.ts
                        │
                 APIクライアント
```

- 分けるかどうかは、実装が似ているかではなく、変更の理由が同じかで決めます。発行画面は、PCとSPで入力項目も操作の順序も同じなので、ViewもViewModelも1つです。幅の違いには、折り返しと余白の指定で対応しています。
- `desktop/`と`mobile/`は、互いをimportしません。共有するものは`shared/`に置きます。一方のViewModelに操作を足しても、もう一方のファイルは変更せずに済みます。
- 状態のチップ、絞り込みのフォーム、失効の確認ダイアログは、PCとSPで見た目も操作も同じです。`shared/ApiKeyListParts.tsx`にUI部品として置き、両方のViewから使います。`*Parts.tsx`には、Viewと同じ依存のルールを適用します。
- 画面構成は、Pageが`useViewportLayout`で選びます。端末の種類は判定せず、Viewportの幅がデザインシステムのブレークポイント`desktop`（48em）以上ならPC用、未満ならSP用にします。
- 画面構成が切り替わると、それまでのViewとHookは破棄されます。切り替えの前後で保つ状態は、切り替えより上で持ちます。絞り込みの条件はPageが`useApiKeyFilter`で持ち、SPで表示中のキーはURLの`?key=`に置いています。失効の確認ダイアログの状態は保たないため、開いたまま幅を変えると閉じます。
