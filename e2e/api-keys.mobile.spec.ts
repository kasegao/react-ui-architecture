import { expect, test } from '@playwright/test';

test('on mobile, moves from the list to the detail and revokes there', async ({ page }) => {
  await page.goto('/api-keys');

  // The mobile list is not a table and has no revoke button
  await expect(page.getByRole('listitem')).toHaveCount(5);
  await expect(page.getByRole('table')).toHaveCount(0);

  await page.getByRole('button', { name: /^CI/ }).click();
  await expect(page).toHaveURL(/\/api-keys\?key=key_5$/);
  await expect(page.getByRole('heading', { name: 'CI', level: 1 })).toBeVisible();
  await expect(page.getByText('読み取りのみ')).toBeVisible();

  await page.getByRole('button', { name: 'このキーを失効' }).click();
  await page.getByRole('dialog').getByRole('button', { name: '失効する' }).click();

  await expect(page.getByText('「CI」を失効しました。')).toBeVisible();
  await expect(page.getByText('失効済み')).toBeVisible();
  await expect(page.getByRole('button', { name: 'このキーを失効' })).toHaveCount(0);

  await page.goBack();
  await expect(page.getByRole('heading', { name: 'APIキー', level: 1 })).toBeVisible();
  await expect(page.getByRole('listitem')).toHaveCount(5);
});

test('keeps the filter and the key being shown when the width changes the layout', async ({ page }) => {
  await page.goto('/api-keys');
  await page.getByLabel('状態').selectOption('active');
  await expect(page.getByRole('listitem')).toHaveCount(3);
  await page.getByRole('button', { name: /^CI/ }).click();
  await expect(page.getByRole('heading', { name: 'CI', level: 1 })).toBeVisible();

  // At desktop width it becomes a table, with the filter kept
  await page.setViewportSize({ width: 1280, height: 720 });
  await expect(page.getByRole('row')).toHaveCount(4);
  await expect(page.getByLabel('状態')).toHaveValue('active');

  // Back at mobile width, it returns to the detail of the key that was shown
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole('heading', { name: 'CI', level: 1 })).toBeVisible();
});
