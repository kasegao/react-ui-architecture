/** PC用とSP用のViewModelが共通で使う型。 */

export type ApiKeyStatus = 'active' | 'expired' | 'revoked';
export type StatusFilter = 'all' | ApiKeyStatus;

export type ApiKeyItem = {
  id: string;
  name: string;
  maskedKey: string;
  scopeLabel: string;
  status: ApiKeyStatus;
  createdAt: string;
  expiresAt: string;
  lastUsedAt: string;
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
  | { type: 'error'; message: string; onRetry: () => void }
  | { type: 'empty' };

export type RevokeDialog =
  | { type: 'closed' }
  | { type: 'confirming'; keyName: string; onConfirm: () => void; onCancel: () => void }
  | { type: 'submitting'; keyName: string }
  | {
      type: 'failed';
      keyName: string;
      message: string;
      onConfirm: () => void;
      onCancel: () => void;
    };

export type Notice = { message: string; onDismiss: () => void } | null;
