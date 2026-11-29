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
import { useTranslation } from 'react-i18next';
import type {
  ApiKeyCreateViewModel,
  ApiKeyFormExpiry,
  ApiKeyFormScope,
} from './ApiKeyCreateViewModel';

type FormViewModel = Exclude<ApiKeyCreateViewModel, { type: 'created' }>;
type CreatedViewModel = Extract<ApiKeyCreateViewModel, { type: 'created' }>;

const narrowStack = stack({ gap: '24', maxWidth: '[40rem]' });
const actions = flex({ wrap: 'wrap', gap: '16' });

const scopes: ApiKeyFormScope[] = ['read', 'write'];
const expiries: ApiKeyFormExpiry[] = ['30', '90', '365', 'never'];

export function ApiKeyCreateView(viewModel: ApiKeyCreateViewModel) {
  const { t } = useTranslation();
  return (
    <div className={stack({ gap: '24' })}>
      <Heading size='32'>
        <HeadingTitle level='h1'>{t('apiKeyCreate.title')}</HeadingTitle>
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
  const { t } = useTranslation();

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
      {editing?.submitFailed && (
        <NotificationBanner bannerStyle='standard' type='error' title={t('apiKeyCreate.submitFailed')}>
          <NotificationBannerBody>{t('common.retryLater')}</NotificationBannerBody>
        </NotificationBanner>
      )}

      <FormControlLabel>
        <Label htmlFor={nameId}>
          {t('apiKey.name')}
          <RequirementBadge>{t('apiKeyCreate.required')}</RequirementBadge>
        </Label>
        <SupportText id={nameSupportId}>{t('apiKeyCreate.nameSupport')}</SupportText>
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
        {nameError && (
          <ErrorText id={nameErrorId}>{t(`apiKeyCreate.nameErrors.${nameError}`)}</ErrorText>
        )}
      </FormControlLabel>

      <FormControlLabel as='fieldset' disabled={!editing}>
        <Legend>{t('apiKey.scope')}</Legend>
        <div className={stack({ gap: '8' })}>
          {scopes.map((scope) => (
            <Radio
              key={scope}
              name='scope'
              value={scope}
              checked={values.scope === scope}
              onChange={() => editing?.onChange({ scope })}
            >
              {t(`apiKey.scopes.${scope}`)}
            </Radio>
          ))}
        </div>
      </FormControlLabel>

      <FormControlLabel>
        <Label htmlFor={expiryId}>{t('apiKey.expiresAt')}</Label>
        <div>
          <Select
            id={expiryId}
            value={values.expiry}
            disabled={!editing}
            onChange={(event) => editing?.onChange({ expiry: event.target.value as ApiKeyFormExpiry })}
          >
            {expiries.map((expiry) => (
              <option key={expiry} value={expiry}>
                {t(`apiKeyCreate.expiries.${expiry}`)}
              </option>
            ))}
          </Select>
        </div>
      </FormControlLabel>

      <div className={actions}>
        <Button type='submit' size='lg' variant='solid-fill' disabled={!editing}>
          {editing ? t('apiKeyCreate.submit') : t('apiKeyCreate.submitting')}
        </Button>
        <Button
          type='button'
          size='lg'
          variant='outline'
          disabled={!editing}
          onClick={editing?.onCancel}
        >
          {t('common.cancel')}
        </Button>
      </div>
    </form>
  );
}

function Created({ keyName, secret, onDone }: CreatedViewModel) {
  const { t } = useTranslation();
  return (
    <div className={narrowStack}>
      <NotificationBanner
        bannerStyle='standard'
        type='success'
        title={t('apiKeyCreate.created')}
        headingLevel='h2'
      >
        <NotificationBannerBody>{t('apiKeyCreate.createdBody')}</NotificationBannerBody>
      </NotificationBanner>
      <Dl>
        <Dt>{t('apiKey.name')}</Dt>
        <Dd>{keyName}</Dd>
        <Dt>{t('apiKey.secret')}</Dt>
        <Dd className={css({ fontFamily: 'mono', overflowWrap: 'anywhere' })}>{secret}</Dd>
      </Dl>
      <div className={actions}>
        <Button size='lg' variant='solid-fill' onClick={onDone}>
          {t('common.backToList')}
        </Button>
      </div>
    </div>
  );
}
