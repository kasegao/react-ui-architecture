import { linkTo } from '@kasegao/storybook-flow/link';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { ApiKeyListMobileView } from './ApiKeyListMobileView';
import type { ApiKeyItem, ApiKeyListMobileScreen } from './ApiKeyListMobileViewModel';

const items: ApiKeyItem[] = [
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
const [activeItem, , revokedItem] = items as [ApiKeyItem, ApiKeyItem, ApiKeyItem];

const onCreate = fn();
const onOpen = fn();
const onBack = fn();
const onRevoke = fn();
const onKeywordChange = fn();
const onStatusChange = fn();

// Stories that only show a state navigate to the story that results from the interaction.
// They skip intermediate states such as submitting
const toList = linkTo('Pages/API keys/Mobile', 'List');
const toDetail = linkTo('Pages/API keys/Mobile', 'Detail');
const toRevokeConfirming = linkTo('Pages/API keys/Mobile', 'Confirm revoke');
const toRevoked = linkTo('Pages/API keys/Mobile', 'Revoked');
const toCreate = linkTo('Pages/Create API key', 'Editing (mobile width)');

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

// A link on an action that cannot be triggered would show up as an arrow in the screen-flow viewer.
// The detail has no "Create API key" button, and the detail behind an open dialog cannot be operated either
const onDetail = { onCreate };
const behindDialog = { screen: detail(activeItem, { onBack, onRevoke }), onCreate };

const meta = {
  title: 'Pages/API keys/Mobile',
  component: ApiKeyListMobileView,
  // The screenshot comparison renders stories with this tag at mobile width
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

export const List: Story = { name: 'List' };

export const NoMatch: Story = {
  name: 'No matches',
  args: {
    screen: list({
      filter: { keyword: 'unknown', status: 'active', onKeywordChange, onStatusChange },
      items: [],
      // There are no items, so no button to open the detail is rendered either
      onOpen,
    }),
  },
};

export const Loading: Story = {
  name: 'Loading',
  args: { screen: { type: 'loading' } },
};

export const LoadError: Story = {
  name: 'Load error',
  args: {
    screen: { type: 'error', onRetry: toList },
  },
};

export const Empty: Story = {
  name: 'Empty',
  args: { screen: { type: 'empty' } },
};

export const Detail: Story = {
  name: 'Detail',
  args: { ...onDetail, screen: detail(activeItem) },
};

export const DetailNotRevocable: Story = {
  name: 'Detail (not revocable)',
  args: { ...onDetail, screen: detail(revokedItem, { onRevoke }) },
};

export const RevokeConfirming: Story = {
  name: 'Confirm revoke',
  args: {
    ...behindDialog,
    revokeDialog: {
      type: 'confirming',
      keyName: 'production-batch',
      onConfirm: toRevoked,
      onCancel: toDetail,
    },
  },
};

export const RevokeSubmitting: Story = {
  name: 'Revoking',
  args: {
    ...behindDialog,
    revokeDialog: { type: 'submitting', keyName: 'production-batch' },
  },
};

export const RevokeFailed: Story = {
  name: 'Revoke failed',
  args: {
    ...behindDialog,
    revokeDialog: {
      type: 'failed',
      keyName: 'production-batch',
      onConfirm: toRevoked,
      onCancel: toDetail,
    },
  },
};

export const Revoked: Story = {
  name: 'Revoked',
  args: {
    ...onDetail,
    screen: detail({ ...activeItem, status: 'revoked', canRevoke: false }, { onRevoke }),
    notice: { type: 'revoked', keyName: 'production-batch', onDismiss: fn() },
  },
};

export const InteractList: Story = {
  name: 'Interact: List',
  args: { screen: list({ onOpen }), onCreate },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getAllByRole('listitem')).toHaveLength(items.length);
    // Revoking happens in the detail, so the list has no revoke button
    await expect(canvas.queryByRole('button', { name: /失効$/ })).toBeNull();

    await userEvent.click(canvas.getByRole('button', { name: /staging/ }));
    await expect(onOpen).toHaveBeenCalledWith('key_3');

    await userEvent.selectOptions(canvas.getByLabelText('状態'), 'revoked');
    await expect(onStatusChange).toHaveBeenCalledWith('revoked');

    await userEvent.click(canvas.getByRole('button', { name: 'APIキーを発行' }));
    await expect(onCreate).toHaveBeenCalledOnce();
  },
};

export const InteractDetail: Story = {
  name: 'Interact: Detail',
  args: { screen: detail(activeItem, { onBack, onRevoke }) },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole('heading', { name: 'production-batch', level: 1 })).toBeVisible();

    await userEvent.click(canvas.getByRole('button', { name: 'このキーを失効' }));
    await expect(onRevoke).toHaveBeenCalledOnce();

    await userEvent.click(canvas.getByRole('button', { name: '一覧へ戻る' }));
    await expect(onBack).toHaveBeenCalledOnce();
  },
};

export const InteractDetailNotRevocable: Story = {
  ...DetailNotRevocable,
  name: 'Interact: Detail (not revocable)',
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('button', { name: 'このキーを失効' })).toBeNull();
  },
};
