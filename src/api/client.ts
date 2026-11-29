import type { ApiKey, CreateApiKeyRequest, CreateApiKeyResponse } from './types';

export class ApiError extends Error {
  constructor(readonly status: number) {
    super(`API request failed with status ${status}`);
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(new URL(path, window.location.origin), {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  });
  if (!response.ok) throw new ApiError(response.status);
  return (await response.json()) as T;
}

export const apiKeysApi = {
  list: () => request<{ items: ApiKey[] }>('/api/api-keys').then((body) => body.items),
  create: (body: CreateApiKeyRequest) =>
    request<CreateApiKeyResponse>('/api/api-keys', { method: 'POST', body: JSON.stringify(body) }),
  revoke: (id: string) => request<ApiKey>(`/api/api-keys/${id}/revoke`, { method: 'POST' }),
};
