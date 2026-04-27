import { expect, test } from '@playwright/test';

test.describe('Authentication', () => {
  // BDR-001 Scenario 1 — Successful registration
  test('registration and login flow', async ({ page }) => {
    const email = `e2e-${Date.now()}@example.com`;

    await page.goto('/register');
    await expect(page.getByRole('heading', { name: /create account/i })).toBeVisible();

    await page.getByLabel(/display name/i).fill('E2E Coach');
    await page.getByLabel(/email/i).fill(email);
    await page.getByLabel(/password/i).fill('password123');
    await page.getByRole('button', { name: /create account/i }).click();

    await expect(page).toHaveURL('/');
    await expect(page.getByRole('heading', { name: /welcome.*e2e coach/i })).toBeVisible();

    await page.getByRole('button', { name: /logout/i }).click();
    await expect(page).toHaveURL('/login');

    await page.getByPlaceholder(/you@example.com/i).fill(email);
    await page.getByLabel(/password/i).fill('password123');
    await page.getByRole('button', { name: /sign in/i }).click();

    await expect(page).toHaveURL('/');
  });

  // BDR-001 Scenario 2 — Duplicate email
  test('rejects duplicate email on registration', async ({ page }) => {
    const email = `dup-${Date.now()}@example.com`;

    await page.goto('/register');
    await page.getByLabel(/display name/i).fill('First');
    await page.getByLabel(/email/i).fill(email);
    await page.getByLabel(/password/i).fill('password123');
    await page.getByRole('button', { name: /create account/i }).click();
    await expect(page).toHaveURL('/');

    await page.getByRole('button', { name: /logout/i }).click();
    await page.goto('/register');
    await page.getByLabel(/display name/i).fill('Duplicate');
    await page.getByLabel(/email/i).fill(email);
    await page.getByLabel(/password/i).fill('password123');
    await page.getByRole('button', { name: /create account/i }).click();

    await expect(page.getByRole('alert')).toBeVisible();
    await expect(page).toHaveURL('/register');
  });

  // BDR-001 Scenario 3 — Weak password (below 8-character minimum)
  test('rejects weak password on registration', async ({ page }) => {
    await page.goto('/register');
    await page.getByLabel(/display name/i).fill('Test User');
    await page.getByLabel(/email/i).fill(`weak-${Date.now()}@example.com`);
    await page.getByLabel(/password/i).fill('short');

    await page.getByRole('button', { name: /create account/i }).click();

    // minLength={8} on the input blocks submission; no server round-trip, no alert
    await expect(page).toHaveURL('/register');
    await expect(page.getByRole('alert')).not.toBeVisible();
  });

  // BDR-001 Scenario 4 — Empty state after registration
  test('shows empty state after registration', async ({ page }) => {
    const email = `empty-${Date.now()}@example.com`;

    await page.goto('/register');
    await page.getByLabel(/display name/i).fill('New User');
    await page.getByLabel(/email/i).fill(email);
    await page.getByLabel(/password/i).fill('password123');
    await page.getByRole('button', { name: /create account/i }).click();

    await expect(page.getByText(/create your first team/i)).toBeVisible();
  });

  test('rejects login with wrong password', async ({ page }) => {
    await page.goto('/login');
    await page.getByPlaceholder(/you@example.com/i).fill('nobody@example.com');
    await page.getByLabel(/password/i).fill('wrongpassword');
    await page.getByRole('button', { name: /sign in/i }).click();

    await expect(page.getByRole('alert')).toBeVisible();
  });
});
