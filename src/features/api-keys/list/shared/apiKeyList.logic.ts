import type { ApiKey } from '../../../../api/types';
import type { ApiKeyItem, ApiKeyStatus, StatusFilter } from './apiKeyList.types';

export function getApiKeyStatus(key: ApiKey, now: Date): ApiKeyStatus {
  if (key.revokedAt !== null) return 'revoked';
  if (key.expiresAt !== null && new Date(key.expiresAt) <= now) return 'expired';
  return 'active';
}

const dateFormatter = new Intl.DateTimeFormat('ja-JP', {
  timeZone: 'Asia/Tokyo',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export function formatDate(iso: string): string {
  return dateFormatter.format(new Date(iso));
}

export function toApiKeyItem(key: ApiKey, now: Date): ApiKeyItem {
  const status = getApiKeyStatus(key, now);
  return {
    id: key.id,
    name: key.name,
    maskedKey: `${key.prefix}…`,
    scopeLabel: key.scope === 'write' ? '読み取り・書き込み' : '読み取りのみ',
    status,
    createdAt: formatDate(key.createdAt),
    expiresAt: key.expiresAt === null ? '無期限' : formatDate(key.expiresAt),
    lastUsedAt: key.lastUsedAt === null ? '未使用' : formatDate(key.lastUsedAt),
    canRevoke: status === 'active',
  };
}

export function filterApiKeyItems(
  items: ApiKeyItem[],
  filter: { keyword: string; status: StatusFilter },
): ApiKeyItem[] {
  const keyword = filter.keyword.trim().toLowerCase();
  return items.filter((item) => {
    if (filter.status !== 'all' && item.status !== filter.status) return false;
    if (keyword === '') return true;
    return (
      item.name.toLowerCase().includes(keyword) || item.maskedKey.toLowerCase().includes(keyword)
    );
  });
}
