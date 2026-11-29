import type { ApiKeyListFilter } from '../shared/apiKeyList.types';
import { useApiKeyItems } from '../shared/useApiKeyItems';
import { useRevokeApiKey } from '../shared/useRevokeApiKey';
import type {
  ApiKeyListDesktopContent,
  ApiKeyListDesktopViewModel,
} from './ApiKeyListDesktopViewModel';

export function useApiKeyListDesktop({
  filter,
  onCreate,
}: {
  filter: ApiKeyListFilter;
  onCreate: () => void;
}): ApiKeyListDesktopViewModel {
  const state = useApiKeyItems(filter);
  const { revokeDialog, notice, requestRevoke } = useRevokeApiKey();

  const content = ((): ApiKeyListDesktopContent => {
    if (state.type !== 'ready') return state;
    return {
      type: 'ready',
      filter,
      rows: state.filteredItems,
      totalCount: state.items.length,
      onRevoke: (id) => {
        const target = state.items.find((item) => item.id === id);
        if (target) requestRevoke(target);
      },
    };
  })();

  return { content, revokeDialog, notice, onCreate };
}
