import { linkTo } from '@kasegao/storybook-flow/link';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { ApiKeyCreateView } from './ApiKeyCreateView';
import type { ApiKeyCreateViewModel, ApiKeyFormValues } from './ApiKeyCreateViewModel';

const onChange = fn();
const onSubmit = fn();
const onCancel = fn();
const onDone = fn();

// Stories that only show a state navigate to the story that results from the interaction.
// They skip intermediate states such as submitting
const toCreated = linkTo('Pages/Create API key', 'Created');
const toCreatedMobile = linkTo('Pages/Create API key', 'Created (mobile width)');
const toDesktopList = linkTo('Pages/API keys/Desktop', 'List');
const toMobileList = linkTo('Pages/API keys/Mobile', 'List');

const emptyValues: ApiKeyFormValues = { name: '', scope: 'read', expiry: '90' };
const filledValues: ApiKeyFormValues = { name: 'CI', scope: 'write', expiry: '365' };

const editing = (patch: Partial<Extract<ApiKeyCreateViewModel, { type: 'editing' }>> = {}) =>
  ({
    type: 'editing',
    values: emptyValues,
    errors: {},
    submitFailed: false,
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
  title: 'Pages/Create API key',
  component: ApiKeyCreateView,
} satisfies Meta<typeof ApiKeyCreateView>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Editing: Story = { name: 'Editing', args: editing() };

// Desktop and mobile share the same View. This checks that it adapts to mobile width
export const EditingMobile: Story = {
  name: 'Editing (mobile width)',
  args: editing({ onSubmit: toCreatedMobile, onCancel: toMobileList }),
  tags: ['mobile'],
  globals: { viewport: { value: 'mobile2', isRotated: false } },
};

export const ValidationError: Story = {
  name: 'Validation error',
  args: editing({ errors: { name: 'required' } }),
};

export const SubmitError: Story = {
  name: 'Submit failed',
  args: editing({ values: filledValues, submitFailed: true }),
};

export const Submitting: Story = {
  name: 'Submitting',
  args: { type: 'submitting', values: filledValues },
};

export const Created: Story = {
  name: 'Created',
  args: created(toDesktopList),
};

export const CreatedMobile: Story = {
  name: 'Created (mobile width)',
  args: created(toMobileList),
  tags: ['mobile'],
  globals: { viewport: { value: 'mobile2', isRotated: false } },
};

export const InteractEditing: Story = {
  name: 'Interact: Editing',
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
  name: 'Interact: Validation error',
  play: async ({ canvas }) => {
    const name = canvas.getByRole('textbox', { name: /名前/ });
    await expect(name).toHaveAccessibleDescription(/名前を入力してください。/);
  },
};

export const InteractSubmitting: Story = {
  ...Submitting,
  name: 'Interact: Submitting',
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole('button', { name: '発行しています' })).toBeDisabled();
    await userEvent.type(canvas.getByRole('textbox', { name: /名前/ }), 'a');
    await expect(onChange).not.toHaveBeenCalled();
  },
};

export const InteractCreated: Story = {
  name: 'Interact: Created',
  args: created(onDone),
  play: async ({ canvas, userEvent }) => {
    await expect(
      canvas.getByText('dk_live_3b7e_9f2c61d04a8e4b17a5c3e0d2f6b81c47'),
    ).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: '一覧へ戻る' }));
    await expect(onDone).toHaveBeenCalledOnce();
  },
};
