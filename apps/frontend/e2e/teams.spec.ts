import { expect, test } from '@playwright/test';

test.describe('Team Management', () => {
  test.beforeEach(async ({ page }) => {
    const email = `team-e2e-${Date.now()}@example.com`;
    await page.goto('/register');
    await page.getByLabel(/display name/i).fill('Coach');
    await page.getByLabel(/email/i).fill(email);
    await page.getByLabel(/password/i).fill('password123');
    await page.getByRole('button', { name: /create account/i }).click();
    await expect(page).toHaveURL('/');
  });

  test('creates a team and navigates to it', async ({ page }) => {
    await page.getByRole('button', { name: /new team/i }).click();
    await page.getByPlaceholder(/team name/i).fill('Thunder Hawks');
    await page.getByRole('button', { name: /^create$/i }).click();

    await expect(page.getByRole('heading', { name: 'Thunder Hawks' })).toBeVisible();
  });

  test('shows team navigation links', async ({ page }) => {
    await page.getByRole('button', { name: /new team/i }).click();
    await page.getByPlaceholder(/team name/i).fill('Test Team');
    await page.getByRole('button', { name: /^create$/i }).click();

    await expect(page.getByRole('link', { name: /schedule/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /roster/i })).toBeVisible();
  });
});
