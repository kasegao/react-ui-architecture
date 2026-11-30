import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { apiKeysApi } from '../../../../api/client';
import { apiKeysQueryKey } from '../../queryKey';
import type { Notice, RevokeDialog } from './apiKeyList.types';

type RevokeTarget = { id: string; name: string };

/** Confirmation, execution and completion notice of a revoke. */
export function useRevokeApiKey(): {
  revokeDialog: RevokeDialog;
  notice: Notice;
  requestRevoke: (target: RevokeTarget) => void;
} {
  const queryClient = useQueryClient();
  const [target, setTarget] = useState<RevokeTarget | null>(null);
  // Name of the key whose completion is being reported
  const [notice, setNotice] = useState<string | null>(null);

  const revoke = useMutation({
    mutationFn: apiKeysApi.revoke,
    onSuccess: async (revoked) => {
      await queryClient.invalidateQueries({ queryKey: apiKeysQueryKey });
      setTarget(null);
      setNotice(revoked.name);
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
    if (revoke.isError) return { type: 'failed', ...actions };
    return { type: 'confirming', ...actions };
  })();

  return {
    revokeDialog,
    notice:
      notice === null
        ? null
        : { type: 'revoked', keyName: notice, onDismiss: () => setNotice(null) },
    requestRevoke: (next) => {
      revoke.reset();
      setTarget(next);
    },
  };
}
