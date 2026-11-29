import { expect, test } from '@playwright/test';

type StoryIndex = {
  entries: Record<string, { id: string; type: string; tags: string[] }>;
};

const desktopViewport = { width: 1280, height: 720 };
const mobileViewport = { width: 390, height: 844 };

test('各Storyの表示がスクリーンショットと一致する', async ({ page, request }) => {
  const index = (await (await request.get('/index.json')).json()) as StoryIndex;
  // play関数を持つStoryは操作後の表示になるため、状態だけを表すStoryを比較する
  const stories = Object.values(index.entries).filter(
    (entry) => entry.type === 'story' && !entry.tags.includes('play-fn'),
  );
  expect(stories.length).toBeGreaterThan(0);

  for (const story of stories) {
    await test.step(story.id, async () => {
      await page.setViewportSize(story.tags.includes('mobile') ? mobileViewport : desktopViewport);
      await page.goto(`/iframe.html?id=${story.id}&viewMode=story`);
      await page.locator('#storybook-root > *').first().waitFor();
      await page.evaluate(() => document.fonts.ready);
      await expect.soft(page).toHaveScreenshot(`${story.id}.png`, {
        fullPage: true,
        animations: 'disabled',
      });
    });
  }
});
