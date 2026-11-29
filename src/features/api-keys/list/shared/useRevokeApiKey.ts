import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { apiKeysApi } from '../../../../api/client';
import { apiKeysQueryKey } from '../../queryKey';
import type { Notice, RevokeDialog } from './apiKeyList.types';

type RevokeTarget = { id: string; name: string };

/** 失効の確認、実行、完了通知。 */
export function useRevokeApiKey(): {
  revokeDialog: RevokeDialog;
  notice: Notice;
  requestRevoke: (target: RevokeTarget) => void;
} {
  const queryClient = useQueryClient();
  const [target, setTarget] = useState<RevokeTarget | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const revoke = useMutation({
    mutationFn: apiKeysApi.revoke,
    onSuccess: async (revoked) => {
      await queryClient.invalidateQueries({ queryKey: apiKeysQueryKey });
      setTarget(null);
      setNotice(`「${revoked.name}」を失効しました。`);
    },
  });

  const revokeDialog = ((): RevokeDialog => {
    if (!target) return { type: 'closed' };
    if (revoke.isPending) return { type: 'submitting', keyName: target.name };

    const actions = {
      keyName: target.name,
      onConfirm: () => revoke.mutate(target.id),
      onCancel: () => setTarget(null),
    };
    if (revoke.isError) {
      return { type: 'failed', message: 'APIキーを失効できませんでした。', ...actions };
    }
    return { type: 'confirming', ...actions };
  })();

  return {
    revokeDialog,
    notice: notice === null ? null : { message: notice, onDismiss: () => setNotice(null) },
    requestRevoke: (next) => {
      revoke.reset();
      setTarget(next);
    },
  };
}
