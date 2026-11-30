import type { ApiKeyListFilter } from '../shared/apiKeyList.types';
import { useApiKeyItems } from '../shared/useApiKeyItems';
import { useRevokeApiKey } from '../shared/useRevokeApiKey';
import type { ApiKeyListMobileScreen, ApiKeyListMobileViewModel } from './ApiKeyListMobileViewModel';

export function useApiKeyListMobile({
  filter,
  selectedKeyId,
  onOpen,
  onBack,
  onCreate,
}: {
  filter: ApiKeyListFilter;
  selectedKeyId: string | null;
  onOpen: (id: string) => void;
  onBack: () => void;
  onCreate: () => void;
}): ApiKeyListMobileViewModel {
  const state = useApiKeyItems(filter);
  const { revokeDialog, notice, requestRevoke } = useRevokeApiKey();

  const screen = ((): ApiKeyListMobileScreen => {
    if (state.type !== 'ready') return state;

    // The detail is shown even for a key that does not match the filter
    const selected = state.items.find((item) => item.id === selectedKeyId);
    if (selected) {
      return { type: 'detail', item: selected, onBack, onRevoke: () => requestRevoke(selected) };
    }
    return {
      type: 'list',
      filter,
      items: state.filteredItems,
      totalCount: state.items.length,
      onOpen,
    };
  })();

  return { screen, revokeDialog, notice, onCreate };
}
