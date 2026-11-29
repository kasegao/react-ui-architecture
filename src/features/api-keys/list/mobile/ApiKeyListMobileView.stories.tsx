import { linkTo } from '@storybook/addon-links';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { ApiKeyListMobileView } from './ApiKeyListMobileView';
import type { ApiKeyItem, ApiKeyListMobileScreen } from './ApiKeyListMobileViewModel';

const items: ApiKeyItem[] = [
  {
    id: 'key_1',
    name: '本番バッチ',
    maskedKey: 'dk_live_8f3a…',
    scopeLabel: '読み取り・書き込み',
    status: 'active',
    createdAt: '2026/04/01',
    expiresAt: '無期限',
    lastUsedAt: '2026/11/26',
    canRevoke: true,
  },
  {
    id: 'key_3',
    name: '検証環境',
    maskedKey: 'dk_test_b902…',
    scopeLabel: '読み取り・書き込み',
    status: 'expired',
    createdAt: '2026/01/10',
    expiresAt: '2026/04/10',
    lastUsedAt: '2026/04/09',
    canRevoke: false,
  },
  {
    id: 'key_4',
    name: '旧バッチ',
    maskedKey: 'dk_live_51de…',
    scopeLabel: '読み取り・書き込み',
    status: 'revoked',
    createdAt: '2025/09/01',
    expiresAt: '無期限',
    lastUsedAt: '2026/04/01',
    canRevoke: false,
  },
];
const [activeItem, , revokedItem] = items as [ApiKeyItem, ApiKeyItem, ApiKeyItem];

const onCreate = fn();
const onOpen = fn();
const onBack = fn();
const onRevoke = fn();
const onKeywordChange = fn();
const onStatusChange = fn();

// 状態だけを表すStoryでは、操作の結果として表示されるStoryへ移動する。
// 送信中のような途中の状態は経由しない
const toList = linkTo('Pages/APIキー一覧/SP', '一覧');
const toDetail = linkTo('Pages/APIキー一覧/SP', '詳細');
const toRevokeConfirming = linkTo('Pages/APIキー一覧/SP', '失効の確認');
const toRevoked = linkTo('Pages/APIキー一覧/SP', '失効の完了通知');
const toCreate = linkTo('Pages/APIキー発行', '入力（SPの幅）');

const list = (patch: Partial<Extract<ApiKeyListMobileScreen, { type: 'list' }>> = {}) =>
  ({
    type: 'list',
    filter: { keyword: '', status: 'all', onKeywordChange, onStatusChange },
    items,
    totalCount: items.length,
    onOpen: toDetail,
    ...patch,
  }) satisfies ApiKeyListMobileScreen;

const detail = (
  item: ApiKeyItem,
  patch: Partial<Extract<ApiKeyListMobileScreen, { type: 'detail' }>> = {},
) =>
  ({
    type: 'detail',
    item,
    onBack: toList,
    onRevoke: toRevokeConfirming,
    ...patch,
  }) satisfies ApiKeyListMobileScreen;

const meta = {
  title: 'Pages/APIキー一覧/SP',
  component: ApiKeyListMobileView,
  // スクリーンショット比較では、このタグが付いたStoryをSPの幅で描画する
  tags: ['mobile'],
  globals: { viewport: { value: 'mobile2', isRotated: false } },
  args: {
    screen: list(),
    revokeDialog: { type: 'closed' },
    notice: null,
    onCreate: toCreate,
  },
} satisfies Meta<typeof ApiKeyListMobileView>;

export default meta;
type Story = StoryObj<typeof meta>;

export const List: Story = { name: '一覧' };

export const NoMatch: Story = {
  name: '絞り込み結果が0件',
  args: {
    screen: list({
      filter: { keyword: 'staging', status: 'active', onKeywordChange, onStatusChange },
      items: [],
    }),
  },
};

export const Loading: Story = {
  name: '読み込み中',
  args: { screen: { type: 'loading' } },
};

export const LoadError: Story = {
  name: '取得エラー',
  args: {
    screen: { type: 'error', message: 'APIキーの一覧を取得できませんでした。', onRetry: toList },
  },
};

export const Empty: Story = {
  name: '0件',
  args: { screen: { type: 'empty' } },
};

export const Detail: Story = {
  name: '詳細',
  args: { screen: detail(activeItem) },
};

export const DetailNotRevocable: Story = {
  name: '詳細（失効できないキー）',
  args: { screen: detail(revokedItem) },
};

export const RevokeConfirming: Story = {
  name: '失効の確認',
  args: {
    screen: detail(activeItem),
    revokeDialog: {
      type: 'confirming',
      keyName: '本番バッチ',
      onConfirm: toRevoked,
      onCancel: toDetail,
    },
  },
};

export const RevokeSubmitting: Story = {
  name: '失効の送信中',
  args: {
    screen: detail(activeItem),
    revokeDialog: { type: 'submitting', keyName: '本番バッチ' },
  },
};

export const RevokeFailed: Story = {
  name: '失効エラー',
  args: {
    screen: detail(activeItem),
    revokeDialog: {
      type: 'failed',
      keyName: '本番バッチ',
      message: 'APIキーを失効できませんでした。',
      onConfirm: toRevoked,
      onCancel: toDetail,
    },
  },
};

export const Revoked: Story = {
  name: '失効の完了通知',
  args: {
    screen: detail({ ...activeItem, status: 'revoked', canRevoke: false }),
    notice: { message: '「本番バッチ」を失効しました。', onDismiss: fn() },
  },
};

export const InteractList: Story = {
  name: '操作: 一覧',
  args: { screen: list({ onOpen }), onCreate },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getAllByRole('listitem')).toHaveLength(items.length);
    // 失効は詳細で行うため、一覧には失効ボタンがない
    await expect(canvas.queryByRole('button', { name: /失効$/ })).toBeNull();

    await userEvent.click(canvas.getByRole('button', { name: /検証環境/ }));
    await expect(onOpen).toHaveBeenCalledWith('key_3');

    await userEvent.selectOptions(canvas.getByLabelText('状態'), 'revoked');
    await expect(onStatusChange).toHaveBeenCalledWith('revoked');

    await userEvent.click(canvas.getByRole('button', { name: 'APIキーを発行' }));
    await expect(onCreate).toHaveBeenCalledOnce();
  },
};

export const InteractDetail: Story = {
  name: '操作: 詳細',
  args: { screen: detail(activeItem, { onBack, onRevoke }) },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole('heading', { name: '本番バッチ', level: 1 })).toBeVisible();

    await userEvent.click(canvas.getByRole('button', { name: 'このキーを失効' }));
    await expect(onRevoke).toHaveBeenCalledOnce();

    await userEvent.click(canvas.getByRole('button', { name: '一覧へ戻る' }));
    await expect(onBack).toHaveBeenCalledOnce();
  },
};

export const InteractDetailNotRevocable: Story = {
  ...DetailNotRevocable,
  name: '操作: 詳細（失効できないキー）',
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('button', { name: 'このキーを失効' })).toBeNull();
  },
};
