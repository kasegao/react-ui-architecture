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
  if (viewModel.screen.type !== type) throw new Error(`screen.type は ${viewModel.screen.type}`);
  return viewModel.screen as Extract<ApiKeyListMobileScreen, { type: T }>;
}

/** 表示中のキーはURLが持つため、テストではHookの引数として渡す。 */
async function renderLoaded(selectedKeyId: string | null) {
  const view = renderHook(
    (props) => useApiKeyListMobile({ filter: useApiKeyFilter(), ...callbacks, ...props }),
    { wrapper: createQueryWrapper(), initialProps: { selectedKeyId } },
  );
  await waitFor(() => expect(view.result.current.screen.type).not.toBe('loading'));
  return view;
}

describe('useApiKeyListMobile', () => {
  it('キーを選んでいなければlistになり、絞り込める', async () => {
    server.use(...createHandlers(seedApiKeys));
    const { result } = await renderLoaded(null);
    expect(screen(result.current, 'list').items).toHaveLength(5);

    act(() => screen(result.current, 'list').filter.onStatusChange('revoked'));

    expect(screen(result.current, 'list').items.map((item) => item.name)).toEqual(['旧バッチ']);
    expect(screen(result.current, 'list').totalCount).toBe(5);
  });

  it('キーを選ぶとdetailになり、選択を解除するとlistへ戻って絞り込みの条件を保つ', async () => {
    server.use(...createHandlers(seedApiKeys));
    const { result, rerender } = await renderLoaded(null);
    act(() => screen(result.current, 'list').filter.onStatusChange('revoked'));

    // 絞り込みの条件に合わないキーも表示する
    rerender({ selectedKeyId: 'key_5' });
    expect(screen(result.current, 'detail').item).toMatchObject({ name: 'CI', status: 'active' });

    rerender({ selectedKeyId: null });
    expect(screen(result.current, 'list').filter.status).toBe('revoked');
  });

  it('存在しないキーを選んでいるときはlistになる', async () => {
    server.use(...createHandlers(seedApiKeys));
    const { result } = await renderLoaded('unknown');

    expect(result.current.screen.type).toBe('list');
  });

  it('detailで失効すると、detailを表示したまま状態と通知に反映する', async () => {
    server.use(...createHandlers(seedApiKeys));
    const { result } = await renderLoaded('key_5');

    act(() => screen(result.current, 'detail').onRevoke());
    const { revokeDialog } = result.current;
    if (revokeDialog.type !== 'confirming') throw new Error(`type は ${revokeDialog.type}`);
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
