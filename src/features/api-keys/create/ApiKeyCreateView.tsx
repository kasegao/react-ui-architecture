import {
  Button,
  Dd,
  Dl,
  Dt,
  ErrorText,
  FormControlLabel,
  Heading,
  HeadingTitle,
  Input,
  Label,
  Legend,
  NotificationBanner,
  NotificationBannerBody,
  Radio,
  RequirementBadge,
  Select,
  SupportText,
} from '@kasegao/dads-ui';
import { css } from '@kasegao/dads-ui/css';
import { flex, stack } from '@kasegao/dads-ui/patterns';
import { useId } from 'react';
import type {
  ApiKeyCreateViewModel,
  ApiKeyFormExpiry,
  ApiKeyFormScope,
} from './ApiKeyCreateViewModel';

type FormViewModel = Exclude<ApiKeyCreateViewModel, { type: 'created' }>;
type CreatedViewModel = Extract<ApiKeyCreateViewModel, { type: 'created' }>;

const narrowStack = stack({ gap: '24', maxWidth: '[40rem]' });
const actions = flex({ wrap: 'wrap', gap: '16' });

const scopeOptions: { value: ApiKeyFormScope; label: string }[] = [
  { value: 'read', label: '読み取りのみ' },
  { value: 'write', label: '読み取り・書き込み' },
];

const expiryOptions: { value: ApiKeyFormExpiry; label: string }[] = [
  { value: '30', label: '30日' },
  { value: '90', label: '90日' },
  { value: '365', label: '1年' },
  { value: 'never', label: '無期限' },
];

export function ApiKeyCreateView(viewModel: ApiKeyCreateViewModel) {
  return (
    <div className={stack({ gap: '24' })}>
      <Heading size='32'>
        <HeadingTitle level='h1'>APIキーを発行</HeadingTitle>
      </Heading>
      {viewModel.type === 'created' ? <Created {...viewModel} /> : <Form viewModel={viewModel} />}
    </div>
  );
}

function Form({ viewModel }: { viewModel: FormViewModel }) {
  const nameId = useId();
  const nameSupportId = useId();
  const nameErrorId = useId();
  const expiryId = useId();

  const { values } = viewModel;
  const editing = viewModel.type === 'editing' ? viewModel : null;
  const nameError = editing?.errors.name;

  return (
    <form
      className={narrowStack}
      noValidate={true}
      onSubmit={(event) => {
        event.preventDefault();
        editing?.onSubmit();
      }}
    >
      {editing?.submitError && (
        <NotificationBanner bannerStyle='standard' type='error' title={editing.submitError}>
          <NotificationBannerBody>時間をおいて、もう一度お試しください。</NotificationBannerBody>
        </NotificationBanner>
      )}

      <FormControlLabel>
        <Label htmlFor={nameId}>
          名前<RequirementBadge>※必須</RequirementBadge>
        </Label>
        <SupportText id={nameSupportId}>用途が分かる名前を40文字以内で入力します。</SupportText>
        <div>
          <Input
            id={nameId}
            className={css({ width: 'full' })}
            value={values.name}
            required={true}
            isError={nameError !== undefined}
            readOnly={!editing}
            aria-describedby={nameError ? `${nameErrorId} ${nameSupportId}` : nameSupportId}
            onChange={(event) => editing?.onChange({ name: event.target.value })}
          />
        </div>
        {nameError && <ErrorText id={nameErrorId}>＊{nameError}</ErrorText>}
      </FormControlLabel>

      <FormControlLabel as='fieldset' disabled={!editing}>
        <Legend>権限</Legend>
        <div className={stack({ gap: '8' })}>
          {scopeOptions.map((option) => (
            <Radio
              key={option.value}
              name='scope'
              value={option.value}
              checked={values.scope === option.value}
              onChange={() => editing?.onChange({ scope: option.value })}
            >
              {option.label}
            </Radio>
          ))}
        </div>
      </FormControlLabel>

      <FormControlLabel>
        <Label htmlFor={expiryId}>有効期限</Label>
        <div>
          <Select
            id={expiryId}
            value={values.expiry}
            disabled={!editing}
            onChange={(event) => editing?.onChange({ expiry: event.target.value as ApiKeyFormExpiry })}
          >
            {expiryOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </div>
      </FormControlLabel>

      <div className={actions}>
        <Button type='submit' size='lg' variant='solid-fill' disabled={!editing}>
          {editing ? '発行する' : '発行しています'}
        </Button>
        <Button
          type='button'
          size='lg'
          variant='outline'
          disabled={!editing}
          onClick={editing?.onCancel}
        >
          キャンセル
        </Button>
      </div>
    </form>
  );
}

function Created({ keyName, secret, onDone }: CreatedViewModel) {
  return (
    <div className={narrowStack}>
      <NotificationBanner
        bannerStyle='standard'
        type='success'
        title='APIキーを発行しました'
        headingLevel='h2'
      >
        <NotificationBannerBody>
          シークレットは、この画面を離れると再表示できません。安全な場所に保存してください。
        </NotificationBannerBody>
      </NotificationBanner>
      <Dl>
        <Dt>名前</Dt>
        <Dd>{keyName}</Dd>
        <Dt>シークレット</Dt>
        <Dd className={css({ fontFamily: 'mono', overflowWrap: 'anywhere' })}>{secret}</Dd>
      </Dl>
      <div className={actions}>
        <Button size='lg' variant='solid-fill' onClick={onDone}>
          一覧へ戻る
        </Button>
      </div>
    </div>
  );
}
