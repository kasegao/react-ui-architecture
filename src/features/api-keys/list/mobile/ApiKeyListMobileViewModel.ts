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
      /** 絞り込み後のキー */
      items: ApiKeyItem[];
      /** 絞り込み前の件数 */
      totalCount: number;
      /** キーを選び、詳細へ進む */
      onOpen: (id: string) => void;
    }
  | {
      type: 'detail';
      item: ApiKeyItem;
      onBack: () => void;
      /** 表示中のキーの確認ダイアログを開く */
      onRevoke: () => void;
    };

/** SP: 一覧には名前、キー、状態だけを並べ、詳細へ進んでから失効する。 */
export type ApiKeyListMobileViewModel = {
  screen: ApiKeyListMobileScreen;
  revokeDialog: RevokeDialog;
  notice: Notice;
  onCreate: () => void;
};
