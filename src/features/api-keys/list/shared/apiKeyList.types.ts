/** PC用とSP用のViewModelが共通で使う型。 */

export type ApiKeyStatus = 'active' | 'expired' | 'revoked';
export type ApiKeyScope = 'read' | 'write';
export type StatusFilter = 'all' | ApiKeyStatus;

export type ApiKeyItem = {
  id: string;
  name: string;
  maskedKey: string;
  scope: ApiKeyScope;
  status: ApiKeyStatus;
  createdAt: string;
  /** nullは無期限 */
  expiresAt: string | null;
  /** nullは未使用 */
  lastUsedAt: string | null;
  canRevoke: boolean;
};

export type ApiKeyListFilter = {
  keyword: string;
  status: StatusFilter;
  onKeywordChange: (keyword: string) => void;
  onStatusChange: (status: StatusFilter) => void;
};

/** 一覧を表示できない状態 */
export type ApiKeyListUnavailable =
  | { type: 'loading' }
  | { type: 'error'; onRetry: () => void }
  | { type: 'empty' };

export type RevokeDialog =
  | { type: 'closed' }
  | { type: 'confirming'; keyName: string; onConfirm: () => void; onCancel: () => void }
  | { type: 'submitting'; keyName: string }
  | { type: 'failed'; keyName: string; onConfirm: () => void; onCancel: () => void };

/** 操作の完了通知。文言は、Viewが種類と値から作る */
export type Notice = { type: 'revoked'; keyName: string; onDismiss: () => void } | null;
