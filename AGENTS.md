# AGENTS.md

A sample that shows how applying MVVM strictly lets Storybook serve as the wireframe: Views are implemented first and reviewed in Storybook. The subject is a console for managing API keys.

This file is a table of contents. Read only the documents you need from the table below.

## Where to look

| Topic | Document |
| --- | --- |
| The five roles of a screen, dependency rules, directory layout | [ARCHITECTURE.md](ARCHITECTURE.md) |
| How to add or change a screen, files and completion criteria per step, links between stories | [docs/WORKFLOW.md](docs/WORKFLOW.md) |
| Kinds of tests, what they cover, commands | [docs/TESTING.md](docs/TESTING.md) |
| Styles and fonts | [docs/FRONTEND.md](docs/FRONTEND.md) |
| How to write ViewModel types | [docs/design-docs/viewmodel-states.md](docs/design-docs/viewmodel-states.md) |
| When to split a screen between desktop and mobile | [docs/design-docs/adaptive-layout.md](docs/design-docs/adaptive-layout.md) |
| Text and internationalization | [docs/design-docs/i18n.md](docs/design-docs/i18n.md) |
| What this sample sets out to verify | [docs/design-docs/core-beliefs.md](docs/design-docs/core-beliefs.md) |
| How to run it | [README.md](README.md) |

## Rules

- A screen is split into `XxxViewModel.ts`, `XxxView.tsx`, `xxx.logic.ts`, `useXxx.ts` and `XxxPage.tsx`.
- When adding or changing a screen, change the ViewModel types first.
- `*View.tsx` and `*Parts.tsx` depend only on the ViewModel, `@kasegao/dads-ui`, `*Parts.tsx` of the same screen, and `useTranslation` from `react-i18next`. They do not import Hooks, Logic, the API client or the router.
- Screens whose flow differs between desktop and mobile are split into `desktop/`, `mobile/` and `shared/`. `desktop/` and `mobile/` do not import each other. Screens with the same flow are not split.
- The Page picks the layout with `useViewportLayout`. State that must survive a switch lives in the Page or in the URL.
- Text on the screen lives in the JSON files under `src/i18n/locales/`, and Views look it up with `useTranslation()`. ViewModels, Logic and Hooks deal in codes and values, not text. When adding text, add it to both `ja.json` and `en.json`.
- Styles are written in the same file as the View, using token names. Values outside the tokens are wrapped in brackets, like `'[40rem]'`. Do not add CSS files.
- When a ViewModel state is added, add the matching story. Story titles and names are written in English. Stories to be checked at mobile width get the `mobile` tag and `globals.viewport`.
- In stories that only show a state, callbacks that change the story being shown get a target from `linkTo` of `@kasegao/storybook-flow/link`. Actions that cannot be triggered in that story, and stories whose name starts with "Interact: ", get `fn()`.
- Dependency versions are pinned exactly.

## Commands to run after a change

- Always: `pnpm typecheck` and `pnpm test`
- When the appearance of a View changes: `pnpm test:vrt`
- When behavior across screens changes: `pnpm test:e2e`

## Keeping the documentation up to date

- When a design or rule changes, update the matching document in the same change. A decision that is not in the repository is invisible to the next person.
- Do not put details in this file. When a document is added, add a row to the table above. Keep it within 100 lines.
- Turn rules that documents cannot enforce into tests, like `src/architecture.test.ts`.
- `src/docs.test.ts` checks for broken relative links and the length of this file.
