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
  it('期限がなく失効もしていなければactive', () => {
    expect(getApiKeyStatus(baseKey, now)).toBe('active');
  });

  it('期限が現在より後ならactive', () => {
    expect(getApiKeyStatus({ ...baseKey, expiresAt: '2026-11-27T00:00:01Z' }, now)).toBe('active');
  });

  it('期限が現在以前ならexpired', () => {
    expect(getApiKeyStatus({ ...baseKey, expiresAt: '2026-11-27T00:00:00Z' }, now)).toBe('expired');
  });

  it('失効済みなら、期限切れでもrevoked', () => {
    const key = { ...baseKey, expiresAt: '2026-01-01T00:00:00Z', revokedAt: '2026-02-01T00:00:00Z' };
    expect(getApiKeyStatus(key, now)).toBe('revoked');
  });
});

describe('formatDate', () => {
  it('日本時間の日付にする', () => {
    expect(formatDate('2026-03-31T15:00:00Z')).toBe('2026/04/01');
  });
});

describe('toApiKeyItem', () => {
  it('有効なキーを表示用の値にする', () => {
    expect(toApiKeyItem({ ...baseKey, lastUsedAt: '2026-11-26T03:12:00Z' }, now)).toEqual({
      id: 'key_1',
      name: '本番バッチ',
      maskedKey: 'dk_live_8f3a…',
      scopeLabel: '読み取り・書き込み',
      status: 'active',
      createdAt: '2026/04/01',
      expiresAt: '無期限',
      lastUsedAt: '2026/11/26',
      canRevoke: true,
    });
  });

  it('有効でないキーは失効できない', () => {
    const item = toApiKeyItem({ ...baseKey, scope: 'read', revokedAt: '2026-05-01T00:00:00Z' }, now);
    expect(item).toMatchObject({
      scopeLabel: '読み取りのみ',
      status: 'revoked',
      lastUsedAt: '未使用',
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

  it('条件がなければすべて返す', () => {
    expect(ids(filterApiKeyItems(items, { keyword: '', status: 'all' }))).toEqual(['a', 'b', 'c']);
  });

  it('名前の部分一致で絞り込む', () => {
    expect(ids(filterApiKeyItems(items, { keyword: 'バッチ', status: 'all' }))).toEqual(['a', 'c']);
  });

  it('キーは大文字と小文字を区別せず、前後の空白を無視して絞り込む', () => {
    expect(ids(filterApiKeyItems(items, { keyword: ' DK_TEST ', status: 'all' }))).toEqual(['b']);
  });

  it('キーワードと状態の両方に一致する行を返す', () => {
    expect(ids(filterApiKeyItems(items, { keyword: 'バッチ', status: 'revoked' }))).toEqual(['c']);
  });
});
