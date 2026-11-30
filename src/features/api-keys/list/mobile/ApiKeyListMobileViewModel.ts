import type {
  ApiKeyItem,
  ApiKeyListFilter,
  ApiKeyListUnavailable,
  Notice,
  RevokeDialog,
} from '../shared/apiKeyList.types';

export type { ApiKeyItem };

export type ApiKeyListMobileScreen =
  | ApiKeyListUnavailable
  | {
      type: 'list';
      filter: ApiKeyListFilter;
      /** Keys after filtering */
      items: ApiKeyItem[];
      /** Number of keys before filtering */
      totalCount: number;
      /** Selects a key and moves to its detail */
      onOpen: (id: string) => void;
    }
  | {
      type: 'detail';
      item: ApiKeyItem;
      onBack: () => void;
      /** Opens the confirmation dialog for the key being shown */
      onRevoke: () => void;
    };

/** Mobile: the list shows only the name, key and status, and keys are revoked from the detail. */
export type ApiKeyListMobileViewModel = {
  screen: ApiKeyListMobileScreen;
  revokeDialog: RevokeDialog;
  notice: Notice;
  onCreate: () => void;
};
