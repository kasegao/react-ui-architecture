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
import type {
  ApiKeyListFilter,
  ApiKeyListUnavailable,
  ApiKeyStatus,
  Notice,
  RevokeDialog,
  StatusFilter,
} from './apiKeyList.types';

/** PC用とSP用のViewが共通で使うUI部品。幅に合わせて折り返す。 */

const statusChips: Record<ApiKeyStatus, { label: string; color: ChipLabelColor }> = {
  active: { label: '有効', color: 'green' },
  expired: { label: '期限切れ', color: 'orange' },
  revoked: { label: '失効済み', color: 'gray' },
};

export function ApiKeyStatusChip({ status }: { status: ApiKeyStatus }) {
  return (
    <ChipLabel variant='outlined' color={statusChips[status].color}>
      {statusChips[status].label}
    </ChipLabel>
  );
}

export function ApiKeyListNotice({ notice }: { notice: Notice }) {
  if (!notice) return null;
  return (
    <NotificationBanner bannerStyle='standard' type='success' title={notice.message}>
      <NotificationBannerClose onClick={notice.onDismiss} />
    </NotificationBanner>
  );
}

export function ApiKeyListUnavailableView({ state }: { state: ApiKeyListUnavailable }) {
  const loadingLabelId = useId();

  switch (state.type) {
    case 'loading':
      return (
        <ProgressIndicator type='stacked' aria-labelledby={loadingLabelId}>
          <ProgressIndicatorSpinner size='lg' />
          <span id={loadingLabelId}>読み込み中</span>
        </ProgressIndicator>
      );

    case 'error':
      return (
        <NotificationBanner
          bannerStyle='standard'
          type='error'
          title='一覧を表示できません'
          headingLevel='h2'
        >
          <NotificationBannerBody>
            <p>{state.message}</p>
            <div className={css({ marginTop: '8' })}>
              <Button size='md' variant='outline' onClick={state.onRetry}>
                再読み込み
              </Button>
            </div>
          </NotificationBannerBody>
        </NotificationBanner>
      );

    case 'empty':
      return <p>APIキーはまだありません。「APIキーを発行」から発行できます。</p>;
  }
}

export function ApiKeyListFilterForm({ filter }: { filter: ApiKeyListFilter }) {
  const keywordId = useId();
  const statusId = useId();

  return (
    <div className={flex({ wrap: 'wrap', align: 'flex-end', gap: '16' })}>
      <FormControlLabel>
        <Label htmlFor={keywordId}>キーワード</Label>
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
        <Label htmlFor={statusId}>状態</Label>
        <div>
          <Select
            id={statusId}
            blockSize='md'
            value={filter.status}
            onChange={(event) => filter.onStatusChange(event.target.value as StatusFilter)}
          >
            <option value='all'>すべて</option>
            <option value='active'>有効</option>
            <option value='expired'>期限切れ</option>
            <option value='revoked'>失効済み</option>
          </Select>
        </div>
      </FormControlLabel>
    </div>
  );
}

export function ApiKeyListCount({ total, shown }: { total: number; shown: number }) {
  return (
    <p className={css({ color: 'solid-gray.700' })} role='status'>
      {total}件中{shown}件を表示
    </p>
  );
}

export function RevokeDialogView({ dialog }: { dialog: RevokeDialog }) {
  const onCancel =
    dialog.type === 'confirming' || dialog.type === 'failed' ? dialog.onCancel : undefined;
  const { dialogProps, headingProps } = useModalDialog({
    open: dialog.type !== 'closed',
    onOpenChange: (open) => {
      if (!open) onCancel?.();
    },
    // 送信中はEscキーで閉じない
    onRequestClose: (event) => {
      if (!onCancel) event.preventDefault();
    },
  });

  return (
    <ModalDialog {...dialogProps} width='32rem'>
      {dialog.type !== 'closed' && (
        <ModalDialogContent>
          <ModalDialogHeader>
            <ModalDialogHeading {...headingProps}>APIキーを失効しますか</ModalDialogHeading>
          </ModalDialogHeader>
          <ModalDialogBody className={stack({ gap: '16' })}>
            <p>
              「{dialog.keyName}
              」を失効すると、このキーを使うリクエストは拒否されます。失効は取り消せません。
            </p>
            {dialog.type === 'failed' && <ErrorText>＊{dialog.message}</ErrorText>}
          </ModalDialogBody>
          <ModalDialogActions className={flex({ wrap: 'wrap', justify: 'flex-end', gap: '16' })}>
            <Button
              size='md'
              variant='outline'
              disabled={dialog.type === 'submitting'}
              onClick={onCancel}
            >
              キャンセル
            </Button>
            <Button
              size='md'
              variant='solid-fill'
              disabled={dialog.type === 'submitting'}
              onClick={dialog.type === 'submitting' ? undefined : dialog.onConfirm}
            >
              {dialog.type === 'submitting' ? '失効しています' : '失効する'}
            </Button>
          </ModalDialogActions>
        </ModalDialogContent>
      )}
    </ModalDialog>
  );
}
