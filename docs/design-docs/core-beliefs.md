# What this sample sets out to verify

Whether applying MVVM strictly lets Storybook serve as the wireframe. Views are implemented first and reviewed in Storybook, and the same Views ship as the production UI, so there is no separate wireframing step whose output has to be kept in sync with the implementation.

## Where to see it in this sample

- **UI and logic can be developed independently, starting from the ViewModel type.** Views and stories do not refer to Hooks, Logic or the API. Tests of Hooks and Logic do not render a View. The only thing the two sides share is `XxxViewModel.ts`.
- **Storybook can take the place of wireframing.** "Pages" in Storybook has 27 states across the create screen and the desktop and mobile list screens. Each one is the production View rendered inside the shared layout. Actions that change the screen or the state have a target story, so the flow can be followed by pressing buttons.
- **The same artifacts serve as wireframe, screen specification, implementation and tests.** A story is the screen under review, the input of the View tests and the input of the screenshot comparison. The MSW handlers are shared by the Hook tests, the app during development and the E2E tests.
- **UI and logic can be tested independently.** Tests are split by role, as in the table in "Testing".
- **Splitting a screen between desktop and mobile does not duplicate the processing.** Fetching, filtering and revoking for the list screen live in the Hooks and Logic under `shared/`; `useApiKeyListDesktop` and `useApiKeyListMobile` only combine them into a ViewModel.
- **It fits development with coding agents.** Each step has a fixed set of files to change and a command that decides completion. The direction of dependencies is checked by `architecture.test.ts`.

"Testing" is [docs/TESTING.md](../TESTING.md); the files and commands for each step are in [docs/WORKFLOW.md](../WORKFLOW.md).

## What it does not verify

Whether designers can carry a design forward by reviewing in Storybook alone, and whether maintaining stories becomes a burden as the number of screens grows, are not verified by this sample.
