import { defineConfig } from '@kasegao/storybook-flow';

const MOBILE_FRAME = { width: 414, height: 896 };

export default defineConfig({
  entry: 'API keys',
  classify: (story) => {
    const mobile = story.tags.includes('mobile');
    return {
      screen: story.title.replace(/^Pages\//, '').replace(/\/(Desktop|Mobile)$/, ''),
      variant: story.name.replace(/ \(mobile width\)$/, ''),
      // Stories with a play function are tests of the View
      hidden: story.tags.includes('play-fn'),
      facet: mobile ? 'Mobile' : 'Desktop',
      frame: mobile ? MOBILE_FRAME : undefined,
    };
  },
  globals: [
    {
      key: 'locale',
      label: 'Language',
      options: [
        { value: 'ja', label: '日本語' },
        { value: 'en', label: 'English' },
      ],
    },
  ],
});
