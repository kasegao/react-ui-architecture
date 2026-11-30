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
  if (viewModel.type !== 'editing') throw new Error(`type is ${viewModel.type}`);
  return viewModel;
}

describe('useApiKeyCreate', () => {
  it('starts as editing with no errors', () => {
    const { result } = renderCreate();

    expect(editing(result.current)).toMatchObject({
      values: { name: '', scope: 'read', expiry: '90' },
      errors: {},
      submitFailed: false,
    });
  });

  it('shows a validation error without calling the API when submitted with an empty name', () => {
    // No handler is registered, so the test fails if the API is called
    const { result } = renderCreate();

    act(() => editing(result.current).onSubmit());
    expect(editing(result.current).errors).toEqual({ name: 'required' });

    act(() => editing(result.current).onChange({ name: 'CI' }));
    expect(editing(result.current).errors).toEqual({});
  });

  it('becomes created after submitting', async () => {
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

  it('returns to editing with the input kept when creating fails', async () => {
    server.use(
      http.post('/api/api-keys', () => HttpResponse.json({ message: 'error' }, { status: 500 })),
    );
    const { result } = renderCreate();

    act(() => editing(result.current).onChange({ name: 'CI' }));
    act(() => editing(result.current).onSubmit());

    await waitFor(() =>
      expect(result.current).toMatchObject({
        type: 'editing',
        submitFailed: true,
        values: { name: 'CI' },
      }),
    );
  });
});
