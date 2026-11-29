import { linkTo } from '@storybook/addon-links';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { ApiKeyListDesktopView } from './ApiKeyListDesktopView';
import type { ApiKeyItem, ApiKeyListDesktopContent } from './ApiKeyListDesktopViewModel';

const rows: ApiKeyItem[] = [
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
    id: 'key_2',
    name: 'ダッシュボード連携',
    maskedKey: 'dk_live_27c1…',
    scopeLabel: '読み取りのみ',
    status: 'active',
    createdAt: '2026/06/15',
    expiresAt: '2027/06/15',
    lastUsedAt: '2026/11/20',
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

const onCreate = fn();
const onRevoke = fn();
const onKeywordChange = fn();
const onStatusChange = fn();
const onRetry = fn();
const onConfirm = fn();
const onCancel = fn();

// 状態だけを表すStoryでは、操作の結果として表示されるStoryへ移動する。
// 送信中のような途中の状態は経由しない
const toList = linkTo('Pages/APIキー一覧/PC', '一覧');
const toRevokeConfirming = linkTo('Pages/APIキー一覧/PC', '失効の確認');
const toRevoked = linkTo('Pages/APIキー一覧/PC', '失効の完了通知');
const toCreate = linkTo('Pages/APIキー発行', '入力');

const ready = (patch: Partial<Extract<ApiKeyListDesktopContent, { type: 'ready' }>> = {}) =>
  ({
    type: 'ready',
    filter: { keyword: '', status: 'all', onKeywordChange, onStatusChange },
    rows,
    totalCount: rows.length,
    onRevoke: toRevokeConfirming,
    ...patch,
  }) satisfies ApiKeyListDesktopContent;

const meta = {
  title: 'Pages/APIキー一覧/PC',
  component: ApiKeyListDesktopView,
  args: {
    content: ready(),
    revokeDialog: { type: 'closed' },
    notice: null,
    onCreate: toCreate,
  },
} satisfies Meta<typeof ApiKeyListDesktopView>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Ready: Story = { name: '一覧' };

export const NoMatch: Story = {
  name: '絞り込み結果が0件',
  args: {
    content: ready({
      filter: { keyword: 'staging', status: 'active', onKeywordChange, onStatusChange },
      rows: [],
    }),
  },
};

export const Loading: Story = {
  name: '読み込み中',
  args: { content: { type: 'loading' } },
};

export const LoadError: Story = {
  name: '取得エラー',
  args: {
    content: { type: 'error', message: 'APIキーの一覧を取得できませんでした。', onRetry: toList },
  },
};

export const Empty: Story = {
  name: '0件',
  args: { content: { type: 'empty' } },
};

export const RevokeConfirming: Story = {
  name: '失効の確認',
  args: {
    revokeDialog: {
      type: 'confirming',
      keyName: '本番バッチ',
      onConfirm: toRevoked,
      onCancel: toList,
    },
  },
};

export const RevokeSubmitting: Story = {
  name: '失効の送信中',
  args: { revokeDialog: { type: 'submitting', keyName: '本番バッチ' } },
};

export const RevokeFailed: Story = {
  name: '失効エラー',
  args: {
    revokeDialog: {
      type: 'failed',
      keyName: '本番バッチ',
      message: 'APIキーを失効できませんでした。',
      onConfirm: toRevoked,
      onCancel: toList,
    },
  },
};

export const Revoked: Story = {
  name: '失効の完了通知',
  args: {
    content: ready({
      rows: rows.map((row) =>
        row.id === 'key_1' ? { ...row, status: 'revoked', canRevoke: false } : row,
      ),
    }),
    notice: { message: '「本番バッチ」を失効しました。', onDismiss: fn() },
  },
};

export const InteractReady: Story = {
  name: '操作: 一覧',
  args: { content: ready({ onRevoke }), onCreate },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getAllByRole('row')).toHaveLength(rows.length + 1);
    // 有効なキーにだけ失効ボタンがある
    await expect(canvas.getAllByRole('button', { name: /を失効$/ })).toHaveLength(2);

    await userEvent.click(canvas.getByRole('button', { name: 'ダッシュボード連携を失効' }));
    await expect(onRevoke).toHaveBeenCalledWith('key_2');

    await userEvent.type(canvas.getByLabelText('キーワード'), 'b');
    await expect(onKeywordChange).toHaveBeenCalledWith('b');

    await userEvent.selectOptions(canvas.getByLabelText('状態'), 'revoked');
    await expect(onStatusChange).toHaveBeenCalledWith('revoked');

    await userEvent.click(canvas.getByRole('button', { name: 'APIキーを発行' }));
    await expect(onCreate).toHaveBeenCalledOnce();
  },
};

export const InteractLoadError: Story = {
  name: '操作: 取得エラー',
  args: {
    content: { type: 'error', message: 'APIキーの一覧を取得できませんでした。', onRetry },
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: '再読み込み' }));
    await expect(onRetry).toHaveBeenCalledOnce();
  },
};

export const InteractRevokeConfirming: Story = {
  name: '操作: 失効の確認',
  args: { revokeDialog: { type: 'confirming', keyName: '本番バッチ', onConfirm, onCancel } },
  play: async ({ canvas, userEvent }) => {
    const dialog = canvas.getByRole('dialog', { name: 'APIキーを失効しますか' });
    await expect(dialog).toHaveTextContent('「本番バッチ」を失効すると');

    await userEvent.click(canvas.getByRole('button', { name: '失効する' }));
    await expect(onConfirm).toHaveBeenCalledOnce();

    await userEvent.click(canvas.getByRole('button', { name: 'キャンセル' }));
    await expect(onCancel).toHaveBeenCalledOnce();
  },
};

export const InteractRevokeSubmitting: Story = {
  ...RevokeSubmitting,
  name: '操作: 失効の送信中',
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: '失効しています' })).toBeDisabled();
    await expect(canvas.getByRole('button', { name: 'キャンセル' })).toBeDisabled();
  },
};
