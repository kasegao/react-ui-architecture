import { linkTo } from '@storybook/addon-links';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { ApiKeyCreateView } from './ApiKeyCreateView';
import type { ApiKeyCreateViewModel, ApiKeyFormValues } from './ApiKeyCreateViewModel';

const onChange = fn();
const onSubmit = fn();
const onCancel = fn();
const onDone = fn();

// 状態だけを表すStoryでは、操作の結果として表示されるStoryへ移動する。
// 送信中のような途中の状態は経由しない
const toCreated = linkTo('Pages/APIキー発行', '発行完了');
const toCreatedMobile = linkTo('Pages/APIキー発行', '発行完了（SPの幅）');
const toDesktopList = linkTo('Pages/APIキー一覧/PC', '一覧');
const toMobileList = linkTo('Pages/APIキー一覧/SP', '一覧');

const emptyValues: ApiKeyFormValues = { name: '', scope: 'read', expiry: '90' };
const filledValues: ApiKeyFormValues = { name: 'CI', scope: 'write', expiry: '365' };

const editing = (patch: Partial<Extract<ApiKeyCreateViewModel, { type: 'editing' }>> = {}) =>
  ({
    type: 'editing',
    values: emptyValues,
    errors: {},
    submitError: null,
    onChange,
    onSubmit: toCreated,
    onCancel: toDesktopList,
    ...patch,
  }) satisfies ApiKeyCreateViewModel;

const created = (onDone: () => void) =>
  ({
    type: 'created',
    keyName: 'CI',
    secret: 'dk_live_3b7e_9f2c61d04a8e4b17a5c3e0d2f6b81c47',
    onDone,
  }) satisfies ApiKeyCreateViewModel;

const meta = {
  title: 'Pages/APIキー発行',
  component: ApiKeyCreateView,
} satisfies Meta<typeof ApiKeyCreateView>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Editing: Story = { name: '入力', args: editing() };

// PCとSPで同じViewを使う。SPの幅に追従することを確かめる
export const EditingMobile: Story = {
  name: '入力（SPの幅）',
  args: editing({ onSubmit: toCreatedMobile, onCancel: toMobileList }),
  tags: ['mobile'],
  globals: { viewport: { value: 'mobile2', isRotated: false } },
};

export const ValidationError: Story = {
  name: '入力エラー',
  args: editing({ errors: { name: '名前を入力してください。' } }),
};

export const SubmitError: Story = {
  name: '発行エラー',
  args: editing({ values: filledValues, submitError: 'APIキーを発行できませんでした。' }),
};

export const Submitting: Story = {
  name: '送信中',
  args: { type: 'submitting', values: filledValues },
};

export const Created: Story = {
  name: '発行完了',
  args: created(toDesktopList),
};

export const CreatedMobile: Story = {
  name: '発行完了（SPの幅）',
  args: created(toMobileList),
  tags: ['mobile'],
  globals: { viewport: { value: 'mobile2', isRotated: false } },
};

export const InteractEditing: Story = {
  name: '操作: 入力',
  args: editing({ onSubmit, onCancel }),
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('textbox', { name: /名前/ }), 'a');
    await expect(onChange).toHaveBeenCalledWith({ name: 'a' });

    await userEvent.click(canvas.getByRole('radio', { name: '読み取り・書き込み' }));
    await expect(onChange).toHaveBeenCalledWith({ scope: 'write' });

    await userEvent.selectOptions(canvas.getByLabelText('有効期限'), 'never');
    await expect(onChange).toHaveBeenCalledWith({ expiry: 'never' });

    await userEvent.click(canvas.getByRole('button', { name: '発行する' }));
    await expect(onSubmit).toHaveBeenCalledOnce();

    await userEvent.click(canvas.getByRole('button', { name: 'キャンセル' }));
    await expect(onCancel).toHaveBeenCalledOnce();
  },
};

export const InteractValidationError: Story = {
  ...ValidationError,
  name: '操作: 入力エラー',
  play: async ({ canvas }) => {
    const name = canvas.getByRole('textbox', { name: /名前/ });
    await expect(name).toHaveAccessibleDescription(/名前を入力してください。/);
  },
};

export const InteractSubmitting: Story = {
  ...Submitting,
  name: '操作: 送信中',
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole('button', { name: '発行しています' })).toBeDisabled();
    await userEvent.type(canvas.getByRole('textbox', { name: /名前/ }), 'a');
    await expect(onChange).not.toHaveBeenCalled();
  },
};

export const InteractCreated: Story = {
  name: '操作: 発行完了',
  args: created(onDone),
  play: async ({ canvas, userEvent }) => {
    await expect(
      canvas.getByText('dk_live_3b7e_9f2c61d04a8e4b17a5c3e0d2f6b81c47'),
    ).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: '一覧へ戻る' }));
    await expect(onDone).toHaveBeenCalledOnce();
  },
};
