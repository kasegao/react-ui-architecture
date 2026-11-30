import { act, renderHook, waitFor } from '@testing-library/react';
import { HttpResponse, http } from 'msw/http';
import { describe, expect, it } from 'vitest';
import { seedApiKeys } from '../../../../mocks/fixtures';
import { createHandlers } from '../../../../mocks/handlers';
import { server } from '../../../../mocks/server';
import { createQueryWrapper } from '../../../../test/queryWrapper';
import type { RevokeDialog } from './apiKeyList.types';
import { useRevokeApiKey } from './useRevokeApiKey';

const target = { id: 'key_1', name: '本番バッチ' };

function renderRevoke() {
  return renderHook(() => useRevokeApiKey(), { wrapper: createQueryWrapper() });
}

function dialog<T extends RevokeDialog['type']>(current: RevokeDialog, type: T) {
  if (current.type !== type) throw new Error(`revokeDialog.type is ${current.type}`);
  return current as Extract<RevokeDialog, { type: T }>;
}

describe('useRevokeApiKey', () => {
  it('closes after submitting and reports completion when confirmed', async () => {
    server.use(...createHandlers(seedApiKeys, { delayMs: 50 }));
    const { result } = renderRevoke();
    expect(result.current.revokeDialog).toEqual({ type: 'closed' });
    expect(result.current.notice).toBeNull();

    act(() => result.current.requestRevoke(target));
    expect(dialog(result.current.revokeDialog, 'confirming').keyName).toBe('本番バッチ');

    act(() => dialog(result.current.revokeDialog, 'confirming').onConfirm());
    await waitFor(() =>
      expect(result.current.revokeDialog).toEqual({ type: 'submitting', keyName: '本番バッチ' }),
    );

    await waitFor(() => expect(result.current.revokeDialog).toEqual({ type: 'closed' }));
    expect(result.current.notice).toMatchObject({ type: 'revoked', keyName: '本番バッチ' });

    act(() => result.current.notice?.onDismiss());
    expect(result.current.notice).toBeNull();
  });

  it('closes without revoking when the confirmation is cancelled', () => {
    const { result } = renderRevoke();

    act(() => result.current.requestRevoke(target));
    act(() => dialog(result.current.revokeDialog, 'confirming').onCancel());

    expect(result.current.revokeDialog).toEqual({ type: 'closed' });
    expect(result.current.notice).toBeNull();
  });

  it('becomes failed when revoking fails, and returns to confirming when reopened', async () => {
    const serverError = () => HttpResponse.json({ message: 'error' }, { status: 500 });
    server.use(http.post('/api/api-keys/:id/revoke', serverError));
    const { result } = renderRevoke();

    act(() => result.current.requestRevoke(target));
    act(() => dialog(result.current.revokeDialog, 'confirming').onConfirm());
    await waitFor(() => expect(result.current.revokeDialog.type).toBe('failed'));
    expect(dialog(result.current.revokeDialog, 'failed').keyName).toBe('本番バッチ');

    act(() => dialog(result.current.revokeDialog, 'failed').onCancel());
    expect(result.current.revokeDialog).toEqual({ type: 'closed' });

    act(() => result.current.requestRevoke(target));
    expect(result.current.revokeDialog.type).toBe('confirming');
  });
});
