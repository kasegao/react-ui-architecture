import { useState } from 'react';
import type { ApiKeyListFilter, StatusFilter } from './apiKeyList.types';

export function useApiKeyFilter(): ApiKeyListFilter {
  const [keyword, setKeyword] = useState('');
  const [status, setStatus] = useState<StatusFilter>('all');
  return { keyword, status, onKeywordChange: setKeyword, onStatusChange: setStatus };
}
