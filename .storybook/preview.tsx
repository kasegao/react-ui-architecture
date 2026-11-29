import type { Preview } from '@storybook/react-vite';
import '../src/app/fonts';
import '../src/app/global.css';
import { AppLayout } from '../src/app/AppLayout';
import { I18nProvider } from '../src/i18n';
import { defaultLocale, isLocale } from '../src/i18n/locale';
// 画面遷移のビューアー（Storybook Flow）に、Storyの一覧とリンクを渡す
import '@kasegao/storybook-flow/preview';

const preview: Preview = {
  parameters: {
    layout: 'fullscreen',
    a11y: { test: 'error' },
  },
  // ツールバーで表示する言語を切り替える
  globalTypes: {
    locale: {
      description: '表示する言語',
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
  // 本番と同じレイアウトの中にViewを描画する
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
