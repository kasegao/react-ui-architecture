import {
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  redirect,
} from '@tanstack/react-router';
import { AppLayout } from './app/AppLayout';
import { ApiKeyCreatePage } from './features/api-keys/create/ApiKeyCreatePage';
import { ApiKeyListPage } from './features/api-keys/list/ApiKeyListPage';

const rootRoute = createRootRoute({
  component: () => (
    <AppLayout>
      <Outlet />
    </AppLayout>
  ),
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  beforeLoad: () => {
    throw redirect({ to: '/api-keys' });
  },
});

const apiKeyListRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/api-keys',
  // The key shown in the mobile detail. Desktop does not use it, but it survives a layout switch
  validateSearch: (search: Record<string, unknown>): { key?: string } =>
    typeof search.key === 'string' ? { key: search.key } : {},
  component: ApiKeyListPage,
});

const apiKeyCreateRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/api-keys/new',
  component: ApiKeyCreatePage,
});

export const router = createRouter({
  routeTree: rootRoute.addChildren([indexRoute, apiKeyListRoute, apiKeyCreateRoute]),
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
