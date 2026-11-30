/** Types shared by the desktop and mobile ViewModels. */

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
  /** null means it never expires */
  expiresAt: string | null;
  /** null means it has never been used */
  lastUsedAt: string | null;
  canRevoke: boolean;
};

export type ApiKeyListFilter = {
  keyword: string;
  status: StatusFilter;
  onKeywordChange: (keyword: string) => void;
  onStatusChange: (status: StatusFilter) => void;
};

/** States in which the list cannot be shown */
export type ApiKeyListUnavailable =
  | { type: 'loading' }
  | { type: 'error'; onRetry: () => void }
  | { type: 'empty' };

export type RevokeDialog =
  | { type: 'closed' }
  | { type: 'confirming'; keyName: string; onConfirm: () => void; onCancel: () => void }
  | { type: 'submitting'; keyName: string }
  | { type: 'failed'; keyName: string; onConfirm: () => void; onCancel: () => void };

/** Notice that an action completed. The View builds the text from the type and the values */
export type Notice = { type: 'revoked'; keyName: string; onDismiss: () => void } | null;
