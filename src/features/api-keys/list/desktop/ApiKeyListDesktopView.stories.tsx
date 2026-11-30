import { linkTo } from '@kasegao/storybook-flow/link';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { ApiKeyListDesktopView } from './ApiKeyListDesktopView';
import type { ApiKeyItem, ApiKeyListDesktopContent } from './ApiKeyListDesktopViewModel';

const rows: ApiKeyItem[] = [
  {
    id: 'key_1',
    name: 'production-batch',
    maskedKey: 'dk_live_8f3a…',
    scope: 'write',
    status: 'active',
    createdAt: '2026/04/01',
    expiresAt: null,
    lastUsedAt: '2026/11/26',
    canRevoke: true,
  },
  {
    id: 'key_2',
    name: 'dashboard',
    maskedKey: 'dk_live_27c1…',
    scope: 'read',
    status: 'active',
    createdAt: '2026/06/15',
    expiresAt: '2027/06/15',
    lastUsedAt: '2026/11/20',
    canRevoke: true,
  },
  {
    id: 'key_3',
    name: 'staging',
    maskedKey: 'dk_test_b902…',
    scope: 'write',
    status: 'expired',
    createdAt: '2026/01/10',
    expiresAt: '2026/04/10',
    lastUsedAt: '2026/04/09',
    canRevoke: false,
  },
  {
    id: 'key_4',
    name: 'legacy-batch',
    maskedKey: 'dk_live_51de…',
    scope: 'write',
    status: 'revoked',
    createdAt: '2025/09/01',
    expiresAt: null,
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

// Stories that only show a state navigate to the story that results from the interaction.
// They skip intermediate states such as submitting
const toList = linkTo('Pages/API keys/Desktop', 'List');
const toRevokeConfirming = linkTo('Pages/API keys/Desktop', 'Confirm revoke');
const toRevoked = linkTo('Pages/API keys/Desktop', 'Revoked');
const toCreate = linkTo('Pages/Create API key', 'Editing');

const ready = (patch: Partial<Extract<ApiKeyListDesktopContent, { type: 'ready' }>> = {}) =>
  ({
    type: 'ready',
    filter: { keyword: '', status: 'all', onKeywordChange, onStatusChange },
    rows,
    totalCount: rows.length,
    onRevoke: toRevokeConfirming,
    ...patch,
  }) satisfies ApiKeyListDesktopContent;

// While the dialog is open, the list behind it cannot be operated.
// A link on an action that cannot be triggered would show up as an arrow in the screen-flow viewer
const behindDialog = { content: ready({ onRevoke }), onCreate };

const meta = {
  title: 'Pages/API keys/Desktop',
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

export const Ready: Story = { name: 'List' };

export const NoMatch: Story = {
  name: 'No matches',
  args: {
    content: ready({
      filter: { keyword: 'unknown', status: 'active', onKeywordChange, onStatusChange },
      rows: [],
      // There are no rows, so no revoke button is rendered either
      onRevoke,
    }),
  },
};

export const Loading: Story = {
  name: 'Loading',
  args: { content: { type: 'loading' } },
};

export const LoadError: Story = {
  name: 'Load error',
  args: {
    content: { type: 'error', onRetry: toList },
  },
};

export const Empty: Story = {
  name: 'Empty',
  args: { content: { type: 'empty' } },
};

export const RevokeConfirming: Story = {
  name: 'Confirm revoke',
  args: {
    ...behindDialog,
    revokeDialog: {
      type: 'confirming',
      keyName: 'production-batch',
      onConfirm: toRevoked,
      onCancel: toList,
    },
  },
};

export const RevokeSubmitting: Story = {
  name: 'Revoking',
  args: { ...behindDialog, revokeDialog: { type: 'submitting', keyName: 'production-batch' } },
};

export const RevokeFailed: Story = {
  name: 'Revoke failed',
  args: {
    ...behindDialog,
    revokeDialog: {
      type: 'failed',
      keyName: 'production-batch',
      onConfirm: toRevoked,
      onCancel: toList,
    },
  },
};

export const Revoked: Story = {
  name: 'Revoked',
  args: {
    content: ready({
      rows: rows.map((row) =>
        row.id === 'key_1' ? { ...row, status: 'revoked', canRevoke: false } : row,
      ),
    }),
    notice: { type: 'revoked', keyName: 'production-batch', onDismiss: fn() },
  },
};

export const InteractReady: Story = {
  name: 'Interact: List',
  args: { content: ready({ onRevoke }), onCreate },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getAllByRole('row')).toHaveLength(rows.length + 1);
    // Only active keys have a revoke button
    await expect(canvas.getAllByRole('button', { name: /を失効$/ })).toHaveLength(2);

    await userEvent.click(canvas.getByRole('button', { name: 'dashboardを失効' }));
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
  name: 'Interact: Load error',
  args: {
    content: { type: 'error', onRetry },
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: '再読み込み' }));
    await expect(onRetry).toHaveBeenCalledOnce();
  },
};

export const InteractRevokeConfirming: Story = {
  name: 'Interact: Confirm revoke',
  args: { revokeDialog: { type: 'confirming', keyName: 'production-batch', onConfirm, onCancel } },
  play: async ({ canvas, userEvent }) => {
    const dialog = canvas.getByRole('dialog', { name: 'APIキーを失効しますか' });
    await expect(dialog).toHaveTextContent('「production-batch」を失効すると');

    await userEvent.click(canvas.getByRole('button', { name: '失効する' }));
    await expect(onConfirm).toHaveBeenCalledOnce();

    await userEvent.click(canvas.getByRole('button', { name: 'キャンセル' }));
    await expect(onCancel).toHaveBeenCalledOnce();
  },
};

export const InteractRevokeSubmitting: Story = {
  ...RevokeSubmitting,
  name: 'Interact: Revoking',
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: '失効しています' })).toBeDisabled();
    await expect(canvas.getByRole('button', { name: 'キャンセル' })).toBeDisabled();
  },
};
