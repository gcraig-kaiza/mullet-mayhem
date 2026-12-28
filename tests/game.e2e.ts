import { test, expect } from '@playwright/test';

test('starts, pauses and restarts a site session', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('button', { name: "LET'S GO" })).toBeVisible();
  await page.getByRole('button', { name: "LET'S GO" }).click();
  await expect(page.locator('#score')).toHaveText('0');
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(700);
  await page.keyboard.up('ArrowRight');
  await page.keyboard.press('Escape');
  await expect(page.getByText('TOOLS DOWN.')).toBeVisible();
  await page.getByRole('button', { name: 'RESTART LEVEL' }).click();
  await expect(page.locator('#score')).toHaveText('0');
});

test('running under the tutorial platforms reaches the checkpoint and a trench fall costs one heart', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: "LET'S GO" }).click();
  await page.keyboard.down('ArrowRight');
  try {
    await page.waitForFunction(() => document.querySelector('#message')?.textContent?.includes('CHECKPOINT REACHED'));
    await page.waitForTimeout(740);
  } finally {
    await page.keyboard.up('ArrowRight');
  }
  await expect(page.locator('#health')).toHaveText('♥ ♥ ♡');
  await expect(page.locator('#score')).toHaveText('100');
  await expect(page.locator('#records')).toHaveText('1/12');

  // The nearby first checkpoint has enough runway to retry the gap.
  await page.keyboard.down('ArrowRight');
  try {
    await page.waitForTimeout(410);
    await page.keyboard.down('Space');
    await page.waitForTimeout(940);
    await page.keyboard.up('Space');
    await expect(page.locator('#power')).toContainText('SMOKO');
  } finally {
    await page.keyboard.up('Space');
    await page.keyboard.up('ArrowRight');
  }
  await expect(page.locator('#health')).toHaveText('♥ ♥ ♡');
});
