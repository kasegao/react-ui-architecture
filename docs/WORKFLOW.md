# Development workflow

A new screen is built in this order.

1. **Write the ViewModel type.** List the states the screen can be in and the actions the user can take. This type is the first version of the screen specification. For a screen whose flow differs between desktop and mobile, write separate ViewModels.
2. **Write the View and its stories.** Make a story for each state and review them in Storybook. This step is the wireframing. No API or Hook is needed yet. Give actions that lead to another screen or state a target story, so that the flow can be followed by pressing buttons. See "Links between stories" below.
3. **Write the Logic and its tests.** Turn what builds ViewModel values from API data, and the input validation, into pure functions.
4. **Write the Hook and its tests.** Prepare MSW handlers and check with tests how the ViewModel transitions.
5. **Connect them in the Page and add the route.**
6. **Write the E2E tests.** Cover the main interactions that span screens.

Once the ViewModel type is settled, step 2 and steps 3–4 do not depend on each other, so different people or coding agents can work on them in parallel.

When a review adds or removes states, change the ViewModel type first. The Views, stories and Hooks that need attention become type errors, which shows what to fix.

When handing work to a coding agent, the files it may change and the completion criteria can be given per step:

| Step | Files to change | Completion criteria |
| --- | --- | --- |
| View | `XxxView.tsx`, `XxxView.stories.tsx` | `pnpm typecheck`, `pnpm test:storybook` and `pnpm test:unit` (dependency rules) pass |
| Logic | `xxx.logic.ts`, `xxx.logic.test.ts` | `pnpm test:unit` passes |
| Hook | `useXxx.ts`, `useXxx.test.tsx` | `pnpm typecheck` and `pnpm test:unit` pass |

## Links between stories

In stories that only show a state, callbacks that change the story being shown get `linkTo('title', 'story name')` from `@kasegao/storybook-flow/link`. For example, pressing "Create API key" in the desktop list story moves to the "Editing" story of the create screen.

- Pick the story of the state that results from the action. States that move on by themselves, such as "Submitting", are skipped: pressing "Revoke" in the confirmation dialog moves to "Revoked".
- Stories checked at mobile width link to stories checked at mobile width.
- Actions that change a value within the same story, such as typing in the filter, get `fn()`.
- Actions that cannot be triggered in that story get `fn()` instead of `linkTo`. This applies to buttons behind an open dialog and to buttons that are not rendered in that state.
- Stories whose name starts with "Interact: " get `fn()` instead of `linkTo`. Their `play` function presses the buttons, so with `linkTo` Storybook would jump to another story right after opening them.
- The arguments of `linkTo` are written as string literals. `src/storyLinks.test.ts` checks that the target stories exist.

## Commands to run after a change

| Change | Commands |
| --- | --- |
| Any change | `pnpm typecheck`, `pnpm test` |
| The appearance of a View changed | `pnpm test:vrt` |
| Behavior across screens changed | `pnpm test:e2e` |

What each test covers is described in [TESTING.md](TESTING.md).
