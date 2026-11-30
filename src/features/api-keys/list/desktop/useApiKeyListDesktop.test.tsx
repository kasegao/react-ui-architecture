import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { seedApiKeys } from '../../../../mocks/fixtures';
import { createHandlers } from '../../../../mocks/handlers';
import { server } from '../../../../mocks/server';
import { createQueryWrapper } from '../../../../test/queryWrapper';
import { useApiKeyFilter } from '../shared/useApiKeyFilter';
import type { ApiKeyListDesktopViewModel } from './ApiKeyListDesktopViewModel';
import { useApiKeyListDesktop } from './useApiKeyListDesktop';

function ready(viewModel: ApiKeyListDesktopViewModel) {
  if (viewModel.content.type !== 'ready') {
    throw new Error(`content.type is ${viewModel.content.type}`);
  }
  return viewModel.content;
}

async function renderReadyList() {
  const onCreate = vi.fn();
  const view = renderHook(() => useApiKeyListDesktop({ filter: useApiKeyFilter(), onCreate }), {
    wrapper: createQueryWrapper(),
  });
  await waitFor(() => expect(view.result.current.content.type).toBe('ready'));
  return view;
}

describe('useApiKeyListDesktop', () => {
  it('filters rows by keyword and status, and keeps the count before filtering', async () => {
    server.use(...createHandlers(seedApiKeys));
    const { result } = await renderReadyList();
    expect(ready(result.current).rows).toHaveLength(5);

    act(() => ready(result.current).filter.onStatusChange('active'));
    act(() => ready(result.current).filter.onKeywordChange('バッチ'));

    expect(ready(result.current).rows.map((row) => row.name)).toEqual(['本番バッチ']);
    expect(ready(result.current).totalCount).toBe(5);
    expect(ready(result.current).filter).toMatchObject({ keyword: 'バッチ', status: 'active' });
  });

  it('revokes a row and reflects it in the row and the notice without leaving the list', async () => {
    server.use(...createHandlers(seedApiKeys));
    const { result } = await renderReadyList();

    act(() => ready(result.current).onRevoke('key_1'));
    const { revokeDialog } = result.current;
    if (revokeDialog.type !== 'confirming') throw new Error(`type is ${revokeDialog.type}`);
    expect(revokeDialog.keyName).toBe('本番バッチ');

    act(() => revokeDialog.onConfirm());
    await waitFor(() =>
      expect(result.current.notice).toMatchObject({ type: 'revoked', keyName: '本番バッチ' }),
    );
    expect(result.current.revokeDialog).toEqual({ type: 'closed' });
    expect(ready(result.current).rows[0]).toMatchObject({ status: 'revoked', canRevoke: false });
  });
});
