import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './vrt',
  forbidOnly: !!process.env.CI,
  reporter: 'list',
  snapshotPathTemplate: '{testDir}/__screenshots__/{arg}{ext}',
  use: { baseURL: 'http://localhost:6007' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'pnpm exec storybook dev -p 6007 --ci --exact-port',
    url: 'http://localhost:6007/index.json',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
