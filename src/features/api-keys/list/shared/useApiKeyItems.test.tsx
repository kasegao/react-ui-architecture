import { act, renderHook, waitFor } from '@testing-library/react';
import { HttpResponse, http } from 'msw/http';
import { describe, expect, it } from 'vitest';
import { seedApiKeys } from '../../../../mocks/fixtures';
import { createHandlers } from '../../../../mocks/handlers';
import { server } from '../../../../mocks/server';
import { createQueryWrapper } from '../../../../test/queryWrapper';
import type { StatusFilter } from './apiKeyList.types';
import { type ApiKeyItemsState, useApiKeyItems } from './useApiKeyItems';

const noFilter = { keyword: '', status: 'all' as StatusFilter };

function renderItems(filter = noFilter) {
  return renderHook((props) => useApiKeyItems(props), {
    wrapper: createQueryWrapper(),
    initialProps: filter,
  });
}

function ready(state: ApiKeyItemsState) {
  if (state.type !== 'ready') throw new Error(`type is ${state.type}`);
  return state;
}

describe('useApiKeyItems', () => {
  it('is loading while fetching and ready once fetched', async () => {
    server.use(...createHandlers(seedApiKeys));
    const { result } = renderItems();

    expect(result.current).toEqual({ type: 'loading' });
    await waitFor(() => expect(result.current.type).toBe('ready'));
    expect(ready(result.current).items.map((item) => item.name)).toEqual([
      '本番バッチ',
      'ダッシュボード連携',
      '検証環境',
      '旧バッチ',
      'CI',
    ]);
  });

  it('is empty when there are no API keys', async () => {
    server.use(...createHandlers([]));
    const { result } = renderItems();

    await waitFor(() => expect(result.current).toEqual({ type: 'empty' }));
  });

  it('is error when fetching fails, and ready after a retry', async () => {
    const serverError = () => HttpResponse.json({ message: 'error' }, { status: 500 });
    server.use(http.get('/api/api-keys', serverError, { once: true }), ...createHandlers(seedApiKeys));
    const { result } = renderItems();

    await waitFor(() => expect(result.current.type).toBe('error'));
    const state = result.current;
    if (state.type !== 'error') throw new Error('unreachable');
    act(() => state.onRetry());

    await waitFor(() => expect(result.current.type).toBe('ready'));
  });

  it('puts matching keys in filteredItems and keeps all keys in items', async () => {
    server.use(...createHandlers(seedApiKeys));
    const { result, rerender } = renderItems();
    await waitFor(() => expect(result.current.type).toBe('ready'));

    rerender({ keyword: 'バッチ', status: 'active' });

    expect(ready(result.current).filteredItems.map((item) => item.name)).toEqual(['本番バッチ']);
    expect(ready(result.current).items).toHaveLength(5);
  });
});
