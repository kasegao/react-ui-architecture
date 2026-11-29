import { useQuery } from '@tanstack/react-query';
import { apiKeysApi } from '../../../../api/client';
import { apiKeysQueryKey } from '../../queryKey';
import { filterApiKeyItems, toApiKeyItem } from './apiKeyList.logic';
import type { ApiKeyItem, ApiKeyListUnavailable, StatusFilter } from './apiKeyList.types';

export type ApiKeyItemsState =
  | ApiKeyListUnavailable
  | {
      type: 'ready';
      /** 絞り込み前のすべてのキー */
      items: ApiKeyItem[];
      /** 絞り込み後のキー */
      filteredItems: ApiKeyItem[];
    };

export function useApiKeyItems(filter: { keyword: string; status: StatusFilter }): ApiKeyItemsState {
  const query = useQuery({ queryKey: apiKeysQueryKey, queryFn: apiKeysApi.list });

  if (query.isPending || (query.isError && query.isFetching)) return { type: 'loading' };
  if (query.isError) {
    return {
      type: 'error',
      message: 'APIキーの一覧を取得できませんでした。',
      onRetry: () => void query.refetch(),
    };
  }
  if (query.data.length === 0) return { type: 'empty' };

  const now = new Date();
  const items = query.data.map((key) => toApiKeyItem(key, now));
  return { type: 'ready', items, filteredItems: filterApiKeyItems(items, filter) };
}
