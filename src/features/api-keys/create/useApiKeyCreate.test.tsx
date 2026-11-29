import { act, renderHook, waitFor } from '@testing-library/react';
import { HttpResponse, http } from 'msw/http';
import { describe, expect, it, vi } from 'vitest';
import { createHandlers } from '../../../mocks/handlers';
import { server } from '../../../mocks/server';
import { createQueryWrapper } from '../../../test/queryWrapper';
import type { ApiKeyCreateViewModel } from './ApiKeyCreateViewModel';
import { useApiKeyCreate } from './useApiKeyCreate';

function renderCreate() {
  const onDone = vi.fn();
  const onCancel = vi.fn();
  const view = renderHook(() => useApiKeyCreate({ onDone, onCancel }), {
    wrapper: createQueryWrapper(),
  });
  return { ...view, onDone, onCancel };
}

function editing(viewModel: ApiKeyCreateViewModel) {
  if (viewModel.type !== 'editing') throw new Error(`type は ${viewModel.type}`);
  return viewModel;
}

describe('useApiKeyCreate', () => {
  it('初期状態はエラーのないediting', () => {
    const { result } = renderCreate();

    expect(editing(result.current)).toMatchObject({
      values: { name: '', scope: 'read', expiry: '90' },
      errors: {},
      submitError: null,
    });
  });

  it('名前が空のまま送信すると、APIを呼ばずに入力エラーを出す', () => {
    // ハンドラーを登録していないため、APIを呼ぶとテストが失敗する
    const { result } = renderCreate();

    act(() => editing(result.current).onSubmit());
    expect(editing(result.current).errors).toEqual({ name: '名前を入力してください。' });

    act(() => editing(result.current).onChange({ name: 'CI' }));
    expect(editing(result.current).errors).toEqual({});
  });

  it('送信するとsubmittingを経てcreatedになる', async () => {
    server.use(...createHandlers([], { delayMs: 50 }));
    const { result, onDone } = renderCreate();

    act(() => editing(result.current).onChange({ name: ' CI ', scope: 'write' }));
    act(() => editing(result.current).onSubmit());
    await waitFor(() => expect(result.current.type).toBe('submitting'));

    await waitFor(() => expect(result.current.type).toBe('created'));
    if (result.current.type !== 'created') throw new Error('unreachable');
    expect(result.current.keyName).toBe('CI');
    expect(result.current.secret).toMatch(/^dk_live_/);

    result.current.onDone();
    expect(onDone).toHaveBeenCalledOnce();
  });

  it('発行に失敗すると、入力を保ったままeditingへ戻る', async () => {
    server.use(
      http.post('/api/api-keys', () => HttpResponse.json({ message: 'error' }, { status: 500 })),
    );
    const { result } = renderCreate();

    act(() => editing(result.current).onChange({ name: 'CI' }));
    act(() => editing(result.current).onSubmit());

    await waitFor(() =>
      expect(result.current).toMatchObject({
        type: 'editing',
        submitError: 'APIキーを発行できませんでした。',
        values: { name: 'CI' },
      }),
    );
  });
});
