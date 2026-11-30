import type {
  ApiKeyItem,
  ApiKeyListFilter,
  ApiKeyListUnavailable,
  Notice,
  RevokeDialog,
} from '../shared/apiKeyList.types';

export type { ApiKeyItem };

export type ApiKeyListDesktopContent =
  | ApiKeyListUnavailable
  | {
      type: 'ready';
      filter: ApiKeyListFilter;
      /** Rows after filtering */
      rows: ApiKeyItem[];
      /** Number of keys before filtering */
      totalCount: number;
      /** Opens the confirmation dialog from a table row */
      onRevoke: (id: string) => void;
    };

/** Desktop: every field is laid out in a table, and keys are revoked per row without leaving the list. */
export type ApiKeyListDesktopViewModel = {
  content: ApiKeyListDesktopContent;
  revokeDialog: RevokeDialog;
  notice: Notice;
  onCreate: () => void;
};
