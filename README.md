# View-first React Architecture

A sample that shows how applying MVVM strictly lets Storybook serve as the wireframe.

A View depends only on the type of its ViewModel. Every state a screen can be in is then a story that passes plain values, with no Hook, no API mock and no router. The stories can be written and reviewed before any of that exists, and the Views in them are the ones that ship.

## The idea

A screen is split into five roles. The View and the Hook never refer to each other; both depend only on the ViewModel type.

| Role | Responsibility |
| --- | --- |
| ViewModel | Types of the state and actions the View needs |
| View | Takes the ViewModel as props and renders the UI |
| Logic | Pure functions that do not depend on React |
| Hook | Fetches data, manages state and side effects, and assembles the ViewModel |
| Page | Connects the Hook and the View |

The ViewModel lists the states a screen can be in as a discriminated union.

```ts
export type ApiKeyCreateViewModel =
  | {
      type: 'editing';
      values: ApiKeyFormValues;
      errors: ApiKeyFormErrors;
      submitFailed: boolean;
      onChange: (patch: Partial<ApiKeyFormValues>) => void;
      onSubmit: () => void;
      onCancel: () => void;
    }
  | { type: 'submitting'; values: ApiKeyFormValues }
  | { type: 'created'; keyName: string; secret: string; onDone: () => void };
```

The props of the View are the ViewModel itself, and the Page only connects the two.

```tsx
export function ApiKeyCreatePage() {
  const navigate = useNavigate();
  const backToList = () => void navigate({ to: '/api-keys' });
  const viewModel = useApiKeyCreate({ onDone: backToList, onCancel: backToList });
  return <ApiKeyCreateView {...viewModel} />;
}
```

"Strictly" means there are no exceptions for Views. A test checks mechanically that no View imports a Hook, Logic, the API client or the router.

## Stories as wireframes

Because a View only renders the values it is given, a story is nothing more than the values of one state.

```tsx
export const Submitting: Story = {
  name: 'Submitting',
  args: { type: 'submitting', values: filledValues },
};
```

Writing one story per state — editing, validation error, submit failure, created, loading, empty, and so on — gives the same thing as a board of wireframe frames, except that each frame is the production View rendered inside the production layout.

- **Order of work.** Write the ViewModel type first, then the View and its stories, and review them. No API or Hook is needed yet. Logic and Hooks can follow after the review, or be built in parallel once the ViewModel type is settled.
- **Screen flow.** Callbacks in stories are given `linkTo`, so pressing a button moves to the story that results from it. [Storybook Flow](https://github.com/kasegao/storybook-flow) lays the stories out as a screen-flow graph built from those links.
- **One artifact, several uses.** The stories are the wireframes, the screen specification, the input of the View tests and the input of the screenshot comparison.

## The sample

The subject is a console for managing API keys: listing and filtering, creating and revoking. The list screen has different layouts for desktop and mobile. There is no backend; [MSW](https://mswjs.io/) stands in for the API. The UI uses [@kasegao/dads-ui](https://www.npmjs.com/package/@kasegao/dads-ui), an unofficial React implementation of the Digital Agency Design System of Japan. The screens are available in Japanese and English.

## Getting started

Node.js 22 or later and pnpm are required.

```sh
pnpm install
pnpm exec playwright install chromium   # browser for the tests
pnpm dev                                # the app: http://localhost:5173
pnpm storybook                          # Storybook: http://localhost:6006
pnpm flow                               # screen-flow graph: http://localhost:6007 (needs Storybook running)
```

"Pages" in Storybook lists the states of each screen: the normal case, loading, errors, empty, and so on. Pressing a button moves to the target story, so the flow between screens can be followed there too.

In the app, MSW answers in place of the API in the browser. The data lives in memory, so reloading the page resets it.

The app picks its language from the browser's language settings; add `?lang=en` or `?lang=ja` to the URL to choose one. In Storybook, switch with "Language" in the toolbar. Storybook defaults to Japanese, and the tests run in Japanese.

## Documentation

| Document | Content |
| --- | --- |
| [ARCHITECTURE.md](ARCHITECTURE.md) | The five roles of a screen, dependency rules, directory layout |
| [docs/design-docs/](docs/design-docs/index.md) | Design decisions and their reasons, and what this sample sets out to verify |
| [docs/FRONTEND.md](docs/FRONTEND.md) | Styles and fonts |
| [docs/TESTING.md](docs/TESTING.md) | How each role is tested, and the commands |
| [docs/WORKFLOW.md](docs/WORKFLOW.md) | How to add or change a screen |
| [AGENTS.md](AGENTS.md) | Development rules for coding agents, and a guide to the documents above |

## License

[MIT](LICENSE)
