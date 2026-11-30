import { expect, test } from '@playwright/test';

test('shows the list and filters by status', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveURL(/\/api-keys$/);
  await expect(page.getByRole('heading', { name: 'APIキー', level: 1 })).toBeVisible();
  await expect(page.getByRole('row')).toHaveCount(6);

  await page.getByLabel('状態').selectOption('revoked');
  await expect(page.getByRole('row')).toHaveCount(2);
  await expect(page.getByRole('rowheader', { name: '旧バッチ' })).toBeVisible();
  await expect(page.getByText('5件中1件を表示')).toBeVisible();
});

test('adds a created API key to the list', async ({ page }) => {
  await page.goto('/api-keys');
  await page.getByRole('button', { name: 'APIキーを発行' }).click();
  await expect(page).toHaveURL(/\/api-keys\/new$/);

  await page.getByRole('button', { name: '発行する' }).click();
  await expect(page.getByText('名前を入力してください。')).toBeVisible();

  await page.getByRole('textbox', { name: /名前/ }).fill('E2E用キー');
  await page.getByRole('radio', { name: '読み取り・書き込み' }).check();
  await page.getByLabel('有効期限').selectOption('never');
  await page.getByRole('button', { name: '発行する' }).click();

  await expect(page.getByRole('heading', { name: 'APIキーを発行しました' })).toBeVisible();
  await expect(page.getByText(/^dk_live_\w{4}_\w{32}$/)).toBeVisible();

  await page.getByRole('button', { name: '一覧へ戻る' }).click();
  await expect(page).toHaveURL(/\/api-keys$/);
  const row = page.getByRole('row').filter({ hasText: 'E2E用キー' });
  await expect(row).toContainText('読み取り・書き込み');
  await expect(row).toContainText('無期限');
  await expect(row).toContainText('有効');
});

test('marks a revoked API key as revoked', async ({ page }) => {
  await page.goto('/api-keys');
  await page.getByRole('button', { name: 'CIを失効' }).click();

  const dialog = page.getByRole('dialog', { name: 'APIキーを失効しますか' });
  await expect(dialog).toContainText('「CI」を失効すると');
  await dialog.getByRole('button', { name: '失効する' }).click();

  await expect(dialog).toBeHidden();
  await expect(page.getByText('「CI」を失効しました。')).toBeVisible();
  const row = page.getByRole('row').filter({ hasText: 'dk_test_e44b' });
  await expect(row).toContainText('失効済み');
  await expect(row.getByRole('button')).toHaveCount(0);
});
