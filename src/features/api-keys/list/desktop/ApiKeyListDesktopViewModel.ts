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
      /** 絞り込み後の行 */
      rows: ApiKeyItem[];
      /** 絞り込み前の件数 */
      totalCount: number;
      /** 表の行から、確認ダイアログを開く */
      onRevoke: (id: string) => void;
    };

/** PC: すべての項目を表に並べ、一覧を表示したまま行ごとに失効する。 */
export type ApiKeyListDesktopViewModel = {
  content: ApiKeyListDesktopContent;
  revokeDialog: RevokeDialog;
  notice: Notice;
  onCreate: () => void;
};
