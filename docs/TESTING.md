# Testing

Each role is tested in its own way.

| Target | How | Command |
| --- | --- | --- |
| Logic | Pure functions tested with Vitest | `pnpm test:unit` |
| Hook | State transitions tested with Vitest and `renderHook`. MSW stands in for the API | `pnpm test:unit` |
| View | Each story is rendered in a real browser, running its `play` function and the accessibility check | `pnpm test:storybook` |
| View | A screenshot of each story is compared with a baseline image | `pnpm test:vrt` |
| The whole app | Playwright drives the app running on MSW | `pnpm test:e2e` |

`pnpm test` runs both `test:unit` and `test:storybook`. `pnpm typecheck` checks the types.

Hooks in `shared/` are tested on their own, regardless of desktop or mobile. The tests of `useApiKeyListDesktop` and `useApiKeyListMobile` cover the transitions specific to each ViewModel; for mobile, for example, that selecting a key turns `screen.type` into `detail`.

Hook tests verify only ViewModel values. For revoking, for example, they check that `revokeDialog.type` goes through `confirming`, `submitting` and `closed`, and that the status of the row becomes `revoked`. No DOM is rendered, so changes to a View do not affect them.

View tests check that the callbacks passed to a story are called with the right arguments. Stories that involve interaction have names starting with "Interact: ". Stories that only show a state get `linkTo` callbacks that move to other stories; interaction stories replace them with `fn()`.

The View tests, the screenshot comparison and the E2E tests all run with the screens in Japanese.

The screenshot comparison covers stories without a `play` function. Stories with the `mobile` tag are rendered 390px wide, the others 1280px wide. The baseline images are in `vrt/__screenshots__/`. They were generated on macOS, so other operating systems show differences from font rendering. When an intended change alters the appearance, or when starting to use another OS, update the baselines with `pnpm test:vrt:update`.

The E2E tests are split into two projects: `desktop`, which runs at desktop width, and `mobile`, which runs at mobile width. Tests whose file name ends in `.mobile.spec.ts` run in `mobile`. They also check that the filter and the key being shown survive a change of width.

`src/architecture.test.ts` checks that `*View.tsx` and `*Parts.tsx` do not import Hooks, Logic, the API client or the router, and that `desktop/` and `mobile/` do not import each other. It is part of `pnpm test:unit`.

`src/storyLinks.test.ts` checks that the targets of `linkTo` in stories exist. `linkTo` does not fail when the target story is missing, so this test is what catches links broken by renaming a title or a story. It is also part of `pnpm test:unit`.
