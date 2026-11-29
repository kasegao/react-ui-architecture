import type { Preview } from '@storybook/react-vite';
import '../src/app/fonts';
import '../src/app/global.css';
import { AppLayout } from '../src/app/AppLayout';

const preview: Preview = {
  parameters: {
    layout: 'fullscreen',
    a11y: { test: 'error' },
  },
  // 本番と同じレイアウトの中にViewを描画する
  decorators: [
    (Story) => (
      <AppLayout>
        <Story />
      </AppLayout>
    ),
  ],
};

export default preview;
