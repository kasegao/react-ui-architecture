# Making invalid states unrepresentable in the ViewModel

A ViewModel lists the states a screen can be in as a discriminated union. The confirmation dialog for revoking has this type:

```ts
export type RevokeDialog =
  | { type: 'closed' }
  | { type: 'confirming'; keyName: string; onConfirm: () => void; onCancel: () => void }
  | { type: 'submitting'; keyName: string }
  | { type: 'failed'; keyName: string; onConfirm: () => void; onCancel: () => void };
```

`submitting` has neither `onConfirm` nor `onCancel`, so no matter how the View is written, it cannot produce a screen that submits twice or cancels while submitting. A type made of flags such as `isOpen` and `isSubmitting` would also allow combinations like `isOpen: false` with `isSubmitting: true` as values.

Stories are written one per case of this type.
