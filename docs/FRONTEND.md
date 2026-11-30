# Frontend implementation

The UI uses [@kasegao/dads-ui](https://www.npmjs.com/package/@kasegao/dads-ui), an unofficial React implementation of the Digital Agency Design System of Japan. What a View may depend on is described in [ARCHITECTURE.md](../ARCHITECTURE.md).

## Styles

Styles use [Panda CSS](https://panda-css.com/). `panda.config.ts` sets `designSystem: '@kasegao/dads-ui'`, which brings in the tokens and component styles of the design system.

The styles of a View are written in the same file as the View.

- For layout such as arrangement and spacing, use `stack` and `flex` from `@kasegao/dads-ui/patterns`.
- For everything else, use `css` from `@kasegao/dads-ui/css`.
- Spacing, colors and text styles are given as token names, such as `gap: '24'`, `color: 'solid-gray.700'` and `textStyle: 'std-18B-160'`. `strictTokens` and `strictPropertyValues` are enabled in `panda.config.ts`, so a token name that does not exist, or a value that is not valid CSS, is a type error.
- Values outside the tokens are wrapped in brackets, like `maxWidth: '[40rem]'`.

The types used for this check are generated into `styled-system/` by `panda codegen`, which runs after `pnpm install`. `styled-system/` is not tracked by Git.

The text and background color of `body` are defined by the design system. Setting `body` under `globalCss` in the application's `panda.config.ts` would replace all of the design system's `body` styles, so it is left unset.

Do not add CSS files.

## Fonts

The fonts are Noto Sans JP and Noto Sans Mono from [Fontsource](https://fontsource.org/), loaded in `src/app/fonts.ts` and bundled with the application. The app, Storybook and the tests never contact an external font service.
