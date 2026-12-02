import { expect, test, type Page } from '@playwright/test';

async function startTap(page: Page) {
  await page.getByRole('button', { name: /^Practice/ }).click();
  await page.getByRole('radio', { name: /^Name the tones/ }).click();
  await page.getByRole('radio', { name: 'Tap the role' }).click();
  await page.getByRole('combobox', { name: 'Key', exact: true }).selectOption('Eb');
  await page.getByRole('button', { name: /^Start/ }).click();
  await expect(page.locator('.prompt-main')).toContainText('Tap the');
}

test('tap a chord tone: the key root is shown faded on the asked string, named', async ({
  page,
}) => {
  await page.goto('./');
  await startTap(page);
  const s = (await page.locator('.prompt-sub').innerText()).match(/string (\d)/)![1];
  const ghosts = page.locator(`[data-testid^="note-${s}-"][data-kind=ghost]`);
  await expect(ghosts.first()).toBeVisible();
  await expect(ghosts.first()).toContainText('E♭');
  // the key name's flat is highlighted
  await expect(page.locator('.prompt-sub .acc')).toHaveText('♭');
});

test('the key-root hint can be turned off', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Preferences' }).click();
  await page.getByRole('switch', { name: /Key root when tapping a chord tone/ }).uncheck();
  await page.getByRole('button', { name: 'Back' }).click();
  await startTap(page);
  await expect(page.locator('[data-kind=ghost]')).toHaveCount(0);
});
