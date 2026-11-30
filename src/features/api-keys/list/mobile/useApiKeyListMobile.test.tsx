import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { seedApiKeys } from '../../../../mocks/fixtures';
import { createHandlers } from '../../../../mocks/handlers';
import { server } from '../../../../mocks/server';
import { createQueryWrapper } from '../../../../test/queryWrapper';
import { useApiKeyFilter } from '../shared/useApiKeyFilter';
import type { ApiKeyListMobileScreen, ApiKeyListMobileViewModel } from './ApiKeyListMobileViewModel';
import { useApiKeyListMobile } from './useApiKeyListMobile';

const callbacks = { onOpen: vi.fn(), onBack: vi.fn(), onCreate: vi.fn() };

function screen<T extends ApiKeyListMobileScreen['type']>(viewModel: ApiKeyListMobileViewModel, type: T) {
  if (viewModel.screen.type !== type) throw new Error(`screen.type is ${viewModel.screen.type}`);
  return viewModel.screen as Extract<ApiKeyListMobileScreen, { type: T }>;
}

/** The key being shown lives in the URL, so tests pass it as an argument to the Hook. */
async function renderLoaded(selectedKeyId: string | null) {
  const view = renderHook(
    (props) => useApiKeyListMobile({ filter: useApiKeyFilter(), ...callbacks, ...props }),
    { wrapper: createQueryWrapper(), initialProps: { selectedKeyId } },
  );
  await waitFor(() => expect(view.result.current.screen.type).not.toBe('loading'));
  return view;
}

describe('useApiKeyListMobile', () => {
  it('is list when no key is selected, and can be filtered', async () => {
    server.use(...createHandlers(seedApiKeys));
    const { result } = await renderLoaded(null);
    expect(screen(result.current, 'list').items).toHaveLength(5);

    act(() => screen(result.current, 'list').filter.onStatusChange('revoked'));

    expect(screen(result.current, 'list').items.map((item) => item.name)).toEqual(['旧バッチ']);
    expect(screen(result.current, 'list').totalCount).toBe(5);
  });

  it('is detail when a key is selected, and returns to list with the filter kept when deselected', async () => {
    server.use(...createHandlers(seedApiKeys));
    const { result, rerender } = await renderLoaded(null);
    act(() => screen(result.current, 'list').filter.onStatusChange('revoked'));

    // A key that does not match the filter is still shown
    rerender({ selectedKeyId: 'key_5' });
    expect(screen(result.current, 'detail').item).toMatchObject({ name: 'CI', status: 'active' });

    rerender({ selectedKeyId: null });
    expect(screen(result.current, 'list').filter.status).toBe('revoked');
  });

  it('is list when the selected key does not exist', async () => {
    server.use(...createHandlers(seedApiKeys));
    const { result } = await renderLoaded('unknown');

    expect(result.current.screen.type).toBe('list');
  });

  it('revokes in detail and reflects it in the status and the notice without leaving detail', async () => {
    server.use(...createHandlers(seedApiKeys));
    const { result } = await renderLoaded('key_5');

    act(() => screen(result.current, 'detail').onRevoke());
    const { revokeDialog } = result.current;
    if (revokeDialog.type !== 'confirming') throw new Error(`type is ${revokeDialog.type}`);
    expect(revokeDialog.keyName).toBe('CI');

    act(() => revokeDialog.onConfirm());
    await waitFor(() =>
      expect(result.current.notice).toMatchObject({ type: 'revoked', keyName: 'CI' }),
    );
    expect(screen(result.current, 'detail').item).toMatchObject({
      status: 'revoked',
      canRevoke: false,
    });
  });
});
