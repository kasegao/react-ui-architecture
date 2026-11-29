import { useNavigate } from '@tanstack/react-router';
import { ApiKeyCreateView } from './ApiKeyCreateView';
import { useApiKeyCreate } from './useApiKeyCreate';

export function ApiKeyCreatePage() {
  const navigate = useNavigate();
  const backToList = () => void navigate({ to: '/api-keys' });
  const viewModel = useApiKeyCreate({ onDone: backToList, onCancel: backToList });
  return <ApiKeyCreateView {...viewModel} />;
}
