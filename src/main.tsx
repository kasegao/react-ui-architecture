import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from '@tanstack/react-router';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './app/fonts';
import './app/global.css';
import { worker } from './mocks/browser';
import { router } from './router';

// バックエンドを持たないPoCのため、本番ビルドでもMSWでAPIを代替する
await worker.start({ onUnhandledFrame: 'bypass' });

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
);
