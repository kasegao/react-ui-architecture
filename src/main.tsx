import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from '@tanstack/react-router';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './app/fonts';
import './app/global.css';
import { I18nProvider } from './i18n';
import { detectLocale } from './i18n/locale';
import { worker } from './mocks/browser';
import { router } from './router';

// This PoC has no backend, so MSW stands in for the API even in production builds
await worker.start({ onUnhandledFrame: 'bypass' });

const locale = detectLocale(window.location.search, navigator.languages);
document.documentElement.lang = locale;

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <I18nProvider locale={locale}>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </I18nProvider>
  </StrictMode>,
);
