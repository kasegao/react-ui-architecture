import { useNavigate, useSearch } from '@tanstack/react-router';
import { useViewportLayout } from '../../../app/useViewportLayout';
import { ApiKeyListDesktopView } from './desktop/ApiKeyListDesktopView';
import { useApiKeyListDesktop } from './desktop/useApiKeyListDesktop';
import { ApiKeyListMobileView } from './mobile/ApiKeyListMobileView';
import { useApiKeyListMobile } from './mobile/useApiKeyListMobile';
import { useApiKeyFilter } from './shared/useApiKeyFilter';

export function ApiKeyListPage() {
  const layout = useViewportLayout();
  const navigate = useNavigate();
  const { key } = useSearch({ from: '/api-keys' });
  // State that must survive a layout switch lives above the switch.
  // The filter lives here, and the key shown on mobile lives in the URL
  const filter = useApiKeyFilter();
  const onCreate = () => void navigate({ to: '/api-keys/new' });

  if (layout === 'desktop') return <Desktop filter={filter} onCreate={onCreate} />;
  return (
    <Mobile
      filter={filter}
      selectedKeyId={key ?? null}
      onOpen={(id) => void navigate({ to: '/api-keys', search: { key: id } })}
      onBack={() => void navigate({ to: '/api-keys' })}
      onCreate={onCreate}
    />
  );
}

function Desktop(props: Parameters<typeof useApiKeyListDesktop>[0]) {
  return <ApiKeyListDesktopView {...useApiKeyListDesktop(props)} />;
}

function Mobile(props: Parameters<typeof useApiKeyListMobile>[0]) {
  return <ApiKeyListMobileView {...useApiKeyListMobile(props)} />;
}
