# ViewModelで不正な状態を表せないようにする

ViewModelは、画面が取り得る状態をDiscriminated Unionで列挙します。失効の確認ダイアログは次の型です。

```ts
export type RevokeDialog =
  | { type: 'closed' }
  | { type: 'confirming'; keyName: string; onConfirm: () => void; onCancel: () => void }
  | { type: 'submitting'; keyName: string }
  | { type: 'failed'; keyName: string; message: string; onConfirm: () => void; onCancel: () => void };
```

`submitting`には`onConfirm`も`onCancel`もないため、送信中に二重送信やキャンセルができる画面は、Viewをどう書いても作れません。`isOpen`や`isSubmitting`などのフラグを並べた型では、`isOpen: false`かつ`isSubmitting: true`のような組み合わせも値として作れてしまいます。

Storyは、この型の各ケースに対応させて作ります。
