import { delay } from 'msw';
import { HttpResponse, http } from 'msw/http';
import type { ApiKey, CreateApiKeyRequest, CreateApiKeyResponse } from '../api/types';

const DAY_MS = 24 * 60 * 60 * 1000;

/** A mock API that keeps API keys in memory. Each call creates independent state. */
export function createHandlers(seed: ApiKey[] = [], options: { delayMs?: number } = {}) {
  let apiKeys = structuredClone(seed);
  let sequence = seed.length;
  const wait = () => delay(options.delayMs ?? 0);

  return [
    http.get('/api/api-keys', async () => {
      await wait();
      return HttpResponse.json({ items: apiKeys });
    }),

    http.post('/api/api-keys', async ({ request }) => {
      await wait();
      const body = (await request.json()) as CreateApiKeyRequest;
      const now = new Date();
      sequence += 1;
      const prefix = `dk_live_${crypto.randomUUID().slice(0, 4)}`;
      const apiKey: ApiKey = {
        id: `key_${sequence}`,
        name: body.name,
        prefix,
        scope: body.scope,
        createdAt: now.toISOString(),
        expiresAt:
          body.expiresInDays === null
            ? null
            : new Date(now.getTime() + body.expiresInDays * DAY_MS).toISOString(),
        revokedAt: null,
        lastUsedAt: null,
      };
      apiKeys = [apiKey, ...apiKeys];
      const response: CreateApiKeyResponse = {
        apiKey,
        secret: `${prefix}_${crypto.randomUUID().replaceAll('-', '')}`,
      };
      return HttpResponse.json(response, { status: 201 });
    }),

    http.post('/api/api-keys/:id/revoke', async ({ params }) => {
      await wait();
      const target = apiKeys.find((key) => key.id === params.id);
      if (!target) return HttpResponse.json({ message: 'not found' }, { status: 404 });
      const revoked: ApiKey = { ...target, revokedAt: new Date().toISOString() };
      apiKeys = apiKeys.map((key) => (key.id === revoked.id ? revoked : key));
      return HttpResponse.json(revoked);
    }),
  ];
}
