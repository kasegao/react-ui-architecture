import { describe, expect, it } from 'vitest';
import type { ApiKey } from '../../../../api/types';
import type { ApiKeyItem } from './apiKeyList.types';
import { filterApiKeyItems, formatDate, getApiKeyStatus, toApiKeyItem } from './apiKeyList.logic';

const now = new Date('2026-11-27T00:00:00Z');

const baseKey: ApiKey = {
  id: 'key_1',
  name: '本番バッチ',
  prefix: 'dk_live_8f3a',
  scope: 'write',
  createdAt: '2026-04-01T01:00:00Z',
  expiresAt: null,
  revokedAt: null,
  lastUsedAt: null,
};

describe('getApiKeyStatus', () => {
  it('is active when it has no expiry and is not revoked', () => {
    expect(getApiKeyStatus(baseKey, now)).toBe('active');
  });

  it('is active when the expiry is in the future', () => {
    expect(getApiKeyStatus({ ...baseKey, expiresAt: '2026-11-27T00:00:01Z' }, now)).toBe('active');
  });

  it('is expired when the expiry is now or in the past', () => {
    expect(getApiKeyStatus({ ...baseKey, expiresAt: '2026-11-27T00:00:00Z' }, now)).toBe('expired');
  });

  it('is revoked even if it has also expired', () => {
    const key = { ...baseKey, expiresAt: '2026-01-01T00:00:00Z', revokedAt: '2026-02-01T00:00:00Z' };
    expect(getApiKeyStatus(key, now)).toBe('revoked');
  });
});

describe('formatDate', () => {
  it('formats the date in Japan time', () => {
    expect(formatDate('2026-03-31T15:00:00Z')).toBe('2026/04/01');
  });
});

describe('toApiKeyItem', () => {
  it('turns an active key into display values', () => {
    expect(toApiKeyItem({ ...baseKey, lastUsedAt: '2026-11-26T03:12:00Z' }, now)).toEqual({
      id: 'key_1',
      name: '本番バッチ',
      maskedKey: 'dk_live_8f3a…',
      scope: 'write',
      status: 'active',
      createdAt: '2026/04/01',
      expiresAt: null,
      lastUsedAt: '2026/11/26',
      canRevoke: true,
    });
  });

  it('does not allow revoking a key that is not active', () => {
    const item = toApiKeyItem({ ...baseKey, scope: 'read', revokedAt: '2026-05-01T00:00:00Z' }, now);
    expect(item).toMatchObject({
      scope: 'read',
      status: 'revoked',
      lastUsedAt: null,
      canRevoke: false,
    });
  });
});

describe('filterApiKeyItems', () => {
  const item = (patch: Partial<ApiKeyItem>): ApiKeyItem => ({ ...toApiKeyItem(baseKey, now), ...patch });
  const items = [
    item({ id: 'a', name: '本番バッチ', maskedKey: 'dk_live_8f3a…', status: 'active' }),
    item({ id: 'b', name: '検証環境', maskedKey: 'dk_test_b902…', status: 'expired' }),
    item({ id: 'c', name: '旧バッチ', maskedKey: 'dk_live_51de…', status: 'revoked' }),
  ];
  const ids = (result: ApiKeyItem[]) => result.map((r) => r.id);

  it('returns everything when there is no filter', () => {
    expect(ids(filterApiKeyItems(items, { keyword: '', status: 'all' }))).toEqual(['a', 'b', 'c']);
  });

  it('filters by a partial match on the name', () => {
    expect(ids(filterApiKeyItems(items, { keyword: 'バッチ', status: 'all' }))).toEqual(['a', 'c']);
  });

  it('filters by key case-insensitively, ignoring surrounding whitespace', () => {
    expect(ids(filterApiKeyItems(items, { keyword: ' DK_TEST ', status: 'all' }))).toEqual(['b']);
  });

  it('returns rows that match both the keyword and the status', () => {
    expect(ids(filterApiKeyItems(items, { keyword: 'バッチ', status: 'revoked' }))).toEqual(['c']);
  });
});
