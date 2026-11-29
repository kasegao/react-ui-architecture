import { expect, test } from '@playwright/test';

test('SPでは一覧から詳細へ進み、詳細で失効できる', async ({ page }) => {
  await page.goto('/api-keys');

  // SPの一覧は表ではなく、失効ボタンもない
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

test('幅を変えて画面構成が切り替わっても、絞り込みの条件と表示中のキーを保つ', async ({ page }) => {
  await page.goto('/api-keys');
  await page.getByLabel('状態').selectOption('active');
  await expect(page.getByRole('listitem')).toHaveCount(3);
  await page.getByRole('button', { name: /^CI/ }).click();
  await expect(page.getByRole('heading', { name: 'CI', level: 1 })).toBeVisible();

  // PCの幅では、絞り込みの条件を保ったまま表になる
  await page.setViewportSize({ width: 1280, height: 720 });
  await expect(page.getByRole('row')).toHaveCount(4);
  await expect(page.getByLabel('状態')).toHaveValue('active');

  // SPの幅へ戻すと、表示していたキーの詳細に戻る
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole('heading', { name: 'CI', level: 1 })).toBeVisible();
});
