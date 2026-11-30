# Architecture

A map of the code layout and the dependency rules. The reasons behind the decisions are in [docs/design-docs/](docs/design-docs/index.md).

## The five roles of a screen

A screen is split into the five roles below. The View and the Hook never refer to each other; both depend only on the ViewModel type.

| Role | File | Responsibility | May depend on |
| --- | --- | --- | --- |
| ViewModel | `XxxViewModel.ts` | Types of the state and actions the View needs | Nothing |
| View | `XxxView.tsx` | Takes the ViewModel as props and renders the UI | ViewModel, the design system, shared UI parts (`XxxParts.tsx`), `useTranslation` from `react-i18next` |
| Logic | `xxx.logic.ts` | Pure functions that do not depend on React | ViewModel, API types |
| Hook | `useXxx.ts` | Data fetching, state management, side effects. Assembles the ViewModel | ViewModel, Logic, the API client |
| Page | `XxxPage.tsx` | Connects the Hook and the View. Uses the router | Hook, View, the router |

How to write ViewModel types is described in [docs/design-docs/viewmodel-states.md](docs/design-docs/viewmodel-states.md).

## Decisions that keep abstractions down

- The props of a View are the ViewModel itself. A Page only writes `<XxxView {...viewModel} />`; there is no mapping layer in between.
- A ViewModel is only a type. It has no class and no factory.
- Mappings that only concern appearance, such as the color of a chip for each status, live in the View. Logic holds what decides the content to show: formatting dates, deriving a status, filtering, validating input.
- Hooks do not use the router. Navigation is passed in by the Page as callbacks, so Hook tests need no router setup.
- Text on the screen is looked up by the View with `useTranslation()`. ViewModels, Logic and Hooks deal in codes and values, not text. The reasons are in [docs/design-docs/i18n.md](docs/design-docs/i18n.md).
- Views may use hooks of the design system (`useModalDialog`, `useId`). What is forbidden is application state and dependencies on the outside world.

## Screens whose layout differs between desktop and mobile

When the flow of interaction differs, the ViewModel, View and Hook are split into `desktop/` and `mobile/`, and the shared types, Logic, Hooks and UI parts (`XxxParts.tsx`) go into `shared/`. `desktop/` and `mobile/` do not import each other. Screens with the same flow are not split.

The Page picks the layout with `useViewportLayout`. State that must survive a switch lives in the Page or in the URL.

The criteria for splitting, and how they apply to the list screen, are in [docs/design-docs/adaptive-layout.md](docs/design-docs/adaptive-layout.md).

## Directory layout

```
src/
  api/                 API types and client
  mocks/               MSW handlers and initial data
  app/                 Shared layout, layout detection
  i18n/                Japanese and English dictionaries, i18next setup, language detection
  features/api-keys/
    list/              Listing and revoking
      ApiKeyListPage.tsx   Picks desktop or mobile by viewport width
      shared/              Shared by desktop and mobile
        apiKeyList.types.ts
        apiKeyList.logic.ts
        useApiKeyItems.ts    Fetching and filtering
        useRevokeApiKey.ts   Confirmation, execution and completion notice of a revoke
        useApiKeyFilter.ts   Filter state
        ApiKeyListParts.tsx  Shared UI parts
      desktop/             Desktop
        ApiKeyListDesktopViewModel.ts
        ApiKeyListDesktopView.tsx
        ApiKeyListDesktopView.stories.tsx
        useApiKeyListDesktop.ts
      mobile/              Mobile (same structure as desktop)
    create/            Creating. Shared by desktop and mobile
      ApiKeyCreateViewModel.ts
      ApiKeyCreateView.tsx
      ApiKeyCreateView.stories.tsx
      apiKeyCreate.logic.ts
      useApiKeyCreate.ts
      ApiKeyCreatePage.tsx
  architecture.test.ts Checks the dependency rules
  router.tsx
e2e/                   Playwright E2E tests
vrt/                   Screenshot comparison of stories
flow.config.ts         Storybook Flow configuration
```

## Rules checked mechanically

| Rule | Check |
| --- | --- |
| `*View.tsx` and `*Parts.tsx` do not import Hooks, Logic, the API client or the router | `src/architecture.test.ts` |
| `desktop/` and `mobile/` do not import each other | `src/architecture.test.ts` |
| ViewModels, Logic and Hooks do not import the dictionaries or the translation library | `src/architecture.test.ts` |
| The Japanese and English dictionaries have the same keys and the same interpolated values | `src/i18n/locales.test.ts` |
| The keys passed to `t()` exist in the dictionary | `src/i18n/i18next.d.ts` (`pnpm typecheck`) |
| Style values are given as token names | `strictTokens` and `strictPropertyValues` in `panda.config.ts` (`pnpm typecheck`) |
| Relative links in the documentation point to existing files. `AGENTS.md` stays within 100 lines | `src/docs.test.ts` |

`src/*.test.ts` are part of `pnpm test:unit`.
