import type { Preview } from '@storybook/react-vite';
import '../src/app/fonts';
import '../src/app/global.css';
import { AppLayout } from '../src/app/AppLayout';
import { I18nProvider } from '../src/i18n';
import { defaultLocale, isLocale } from '../src/i18n/locale';
// Hands the list of stories and their links to the screen-flow viewer (Storybook Flow)
import '@kasegao/storybook-flow/preview';

const preview: Preview = {
  parameters: {
    layout: 'fullscreen',
    a11y: { test: 'error' },
  },
  // Switch the display language from the toolbar
  globalTypes: {
    locale: {
      description: 'Display language',
      toolbar: {
        title: 'Language',
        icon: 'globe',
        items: [
          { value: 'ja', title: '日本語' },
          { value: 'en', title: 'English' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { locale: defaultLocale },
  // Render Views inside the same layout as production
  decorators: [
    (Story, { globals }) => (
      <I18nProvider locale={isLocale(globals.locale) ? globals.locale : defaultLocale}>
        <AppLayout>
          <Story />
        </AppLayout>
      </I18nProvider>
    ),
  ],
};

export default preview;
