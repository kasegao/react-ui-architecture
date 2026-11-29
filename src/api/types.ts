export type ApiKeyScope = 'read' | 'write';

export type ApiKey = {
  id: string;
  name: string;
  prefix: string;
  scope: ApiKeyScope;
  createdAt: string;
  expiresAt: string | null;
  revokedAt: string | null;
  lastUsedAt: string | null;
};

export type CreateApiKeyRequest = {
  name: string;
  scope: ApiKeyScope;
  expiresInDays: number | null;
};

export type CreateApiKeyResponse = {
  apiKey: ApiKey;
  secret: string;
};
