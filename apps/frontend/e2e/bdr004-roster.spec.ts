import { expect, test } from '@playwright/test';

const API = 'http://localhost:3000';
const TS = Date.now();

async function apiPost(url: string, body: object, token?: string) {
  const res = await fetch(`${API}${url}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });
  return res.json();
}

test.describe.configure({ mode: 'serial' });

test.describe('BDR-004 Roster Management — UI', () => {
  let teamId: string;
  let coachEmail: string;
  let coachToken: string;
  let playerDisplayName: string;

  test.beforeAll(async () => {
    coachEmail = `bdr004ui-coach-${TS}@test.com`;
    const playerEmail = `bdr004ui-player-${TS}@test.com`;
    playerDisplayName = 'UI Test Player';

    // Register coach
    const coachReg = await apiPost('/auth/register', {
      email: coachEmail,
      password: 'Test1234!',
      displayName: 'UI Coach',
    });
    coachToken = coachReg.accessToken;

    // Register player
    const playerReg = await apiPost('/auth/register', {
      email: playerEmail,
      password: 'Test1234!',
      displayName: playerDisplayName,
    });
    const playerToken = playerReg.accessToken;
    const playerUserId = playerReg.user.id;

    // Create team
    const team = await apiPost('/teams', { name: 'BDR004-UI-Team', sport: 'Soccer' }, coachToken);
    teamId = team.id;

    // Create invite and have player accept
    const invite = await apiPost(`/teams/${teamId}/invites`, { role: 'player' }, coachToken);
    await apiPost(`/invites/${invite.code}/accept`, {}, playerToken);

    // Add player to roster with jersey and position
    await apiPost(
      `/teams/${teamId}/roster`,
      { userId: playerUserId, jerseyNumber: 42, position: 'Midfielder' },
      coachToken,
    );
  });

  test('S1-UI — roster page shows player added via API', async ({ page }) => {
    // Log in as coach via the UI
    await page.goto('/login');
    await page.getByLabel(/email/i).fill(coachEmail);
    await page.getByLabel(/password/i).fill('Test1234!');
    await page.getByRole('button', { name: /log in|sign in/i }).click();
    await expect(page).toHaveURL('/');

    // Navigate to the team roster page
    await page.goto(`/teams/${teamId}/roster`);

    // Verify page heading
    await expect(page.getByRole('heading', { name: /roster/i })).toBeVisible();

    // Verify player count badge (1 player)
    await expect(page.getByText('1 players')).toBeVisible();

    // Verify player row appears in the table
    await expect(page.getByText(playerDisplayName)).toBeVisible();
    await expect(page.getByText('42')).toBeVisible();
    await expect(page.getByText('Midfielder')).toBeVisible();
  });

  test('S1-UI — empty roster shows placeholder text', async ({ page }) => {
    // Create a second empty team
    const emptyTeam = await apiPost(
      '/teams',
      { name: 'BDR004-UI-EmptyTeam', sport: 'Baseball' },
      coachToken,
    );

    await page.goto('/login');
    await page.getByLabel(/email/i).fill(coachEmail);
    await page.getByLabel(/password/i).fill('Test1234!');
    await page.getByRole('button', { name: /log in|sign in/i }).click();
    await expect(page).toHaveURL('/');

    await page.goto(`/teams/${emptyTeam.id}/roster`);
    await expect(page.getByText(/no players on the roster yet/i)).toBeVisible();
  });

  test('S1-UI — TeamPage has Roster navigation link', async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel(/email/i).fill(coachEmail);
    await page.getByLabel(/password/i).fill('Test1234!');
    await page.getByRole('button', { name: /log in|sign in/i }).click();
    await expect(page).toHaveURL('/');

    await page.goto(`/teams/${teamId}`);
    const rosterLink = page.getByRole('link', { name: /roster/i });
    await expect(rosterLink).toBeVisible();
    await rosterLink.click();
    await expect(page).toHaveURL(`/teams/${teamId}/roster`);
    await expect(page.getByText(playerDisplayName)).toBeVisible();
  });
});
