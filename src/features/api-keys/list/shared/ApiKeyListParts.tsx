import {
  Button,
  ChipLabel,
  type ChipLabelColor,
  ErrorText,
  FormControlLabel,
  Input,
  Label,
  ModalDialog,
  ModalDialogActions,
  ModalDialogBody,
  ModalDialogContent,
  ModalDialogHeader,
  ModalDialogHeading,
  NotificationBanner,
  NotificationBannerBody,
  NotificationBannerClose,
  ProgressIndicator,
  ProgressIndicatorSpinner,
  Select,
  useModalDialog,
} from '@kasegao/dads-ui';
import { css } from '@kasegao/dads-ui/css';
import { flex, stack } from '@kasegao/dads-ui/patterns';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import type {
  ApiKeyListFilter,
  ApiKeyListUnavailable,
  ApiKeyStatus,
  Notice,
  RevokeDialog,
  StatusFilter,
} from './apiKeyList.types';

/** UI parts shared by the desktop and mobile Views. They wrap to fit the width. */

const statusColors: Record<ApiKeyStatus, ChipLabelColor> = {
  active: 'green',
  expired: 'orange',
  revoked: 'gray',
};
const statuses: ApiKeyStatus[] = ['active', 'expired', 'revoked'];

export function ApiKeyStatusChip({ status }: { status: ApiKeyStatus }) {
  const { t } = useTranslation();
  return (
    <ChipLabel variant='outlined' color={statusColors[status]}>
      {t(`apiKey.statuses.${status}`)}
    </ChipLabel>
  );
}

export function ApiKeyListNotice({ notice }: { notice: Notice }) {
  const { t } = useTranslation();
  if (!notice) return null;
  return (
    <NotificationBanner
      bannerStyle='standard'
      type='success'
      title={t('apiKeyList.revoked', { name: notice.keyName })}
    >
      <NotificationBannerClose onClick={notice.onDismiss} />
    </NotificationBanner>
  );
}

export function ApiKeyListUnavailableView({ state }: { state: ApiKeyListUnavailable }) {
  const loadingLabelId = useId();
  const { t } = useTranslation();

  switch (state.type) {
    case 'loading':
      return (
        <ProgressIndicator type='stacked' aria-labelledby={loadingLabelId}>
          <ProgressIndicatorSpinner size='lg' />
          <span id={loadingLabelId}>{t('apiKeyList.loading')}</span>
        </ProgressIndicator>
      );

    case 'error':
      return (
        <NotificationBanner
          bannerStyle='standard'
          type='error'
          title={t('apiKeyList.loadErrorTitle')}
          headingLevel='h2'
        >
          <NotificationBannerBody>
            <p>{t('apiKeyList.loadErrorBody')}</p>
            <div className={css({ marginTop: '8' })}>
              <Button size='md' variant='outline' onClick={state.onRetry}>
                {t('apiKeyList.reload')}
              </Button>
            </div>
          </NotificationBannerBody>
        </NotificationBanner>
      );

    case 'empty':
      return <p>{t('apiKeyList.empty')}</p>;
  }
}

export function ApiKeyListFilterForm({ filter }: { filter: ApiKeyListFilter }) {
  const keywordId = useId();
  const statusId = useId();
  const { t } = useTranslation();

  return (
    <div className={flex({ wrap: 'wrap', align: 'flex-end', gap: '16' })}>
      <FormControlLabel>
        <Label htmlFor={keywordId}>{t('apiKeyList.keyword')}</Label>
        <div>
          <Input
            id={keywordId}
            blockSize='md'
            value={filter.keyword}
            onChange={(event) => filter.onKeywordChange(event.target.value)}
          />
        </div>
      </FormControlLabel>
      <FormControlLabel>
        <Label htmlFor={statusId}>{t('apiKey.status')}</Label>
        <div>
          <Select
            id={statusId}
            blockSize='md'
            value={filter.status}
            onChange={(event) => filter.onStatusChange(event.target.value as StatusFilter)}
          >
            <option value='all'>{t('apiKeyList.allStatuses')}</option>
            {statuses.map((status) => (
              <option key={status} value={status}>
                {t(`apiKey.statuses.${status}`)}
              </option>
            ))}
          </Select>
        </div>
      </FormControlLabel>
    </div>
  );
}

export function ApiKeyListCount({ total, shown }: { total: number; shown: number }) {
  const { t } = useTranslation();
  return (
    <p className={css({ color: 'solid-gray.700' })} role='status'>
      {t('apiKeyList.count', { total, shown })}
    </p>
  );
}

export function RevokeDialogView({ dialog }: { dialog: RevokeDialog }) {
  const { t } = useTranslation();
  const onCancel =
    dialog.type === 'confirming' || dialog.type === 'failed' ? dialog.onCancel : undefined;
  const { dialogProps, headingProps } = useModalDialog({
    open: dialog.type !== 'closed',
    onOpenChange: (open) => {
      if (!open) onCancel?.();
    },
    // Do not close with Esc while submitting
    onRequestClose: (event) => {
      if (!onCancel) event.preventDefault();
    },
  });

  return (
    <ModalDialog {...dialogProps} width='32rem'>
      {dialog.type !== 'closed' && (
        <ModalDialogContent>
          <ModalDialogHeader>
            <ModalDialogHeading {...headingProps}>
              {t('apiKeyList.revokeDialog.title')}
            </ModalDialogHeading>
          </ModalDialogHeader>
          <ModalDialogBody className={stack({ gap: '16' })}>
            <p>{t('apiKeyList.revokeDialog.body', { name: dialog.keyName })}</p>
            {dialog.type === 'failed' && <ErrorText>{t('apiKeyList.revokeDialog.failed')}</ErrorText>}
          </ModalDialogBody>
          <ModalDialogActions className={flex({ wrap: 'wrap', justify: 'flex-end', gap: '16' })}>
            <Button
              size='md'
              variant='outline'
              disabled={dialog.type === 'submitting'}
              onClick={onCancel}
            >
              {t('common.cancel')}
            </Button>
            <Button
              size='md'
              variant='solid-fill'
              disabled={dialog.type === 'submitting'}
              onClick={dialog.type === 'submitting' ? undefined : dialog.onConfirm}
            >
              {dialog.type === 'submitting'
                ? t('apiKeyList.revokeDialog.submitting')
                : t('apiKeyList.revokeDialog.confirm')}
            </Button>
          </ModalDialogActions>
        </ModalDialogContent>
      )}
    </ModalDialog>
  );
}
