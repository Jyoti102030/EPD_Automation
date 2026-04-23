/**
 * Auth setup — runs once before all test projects that declare `dependencies: ['setup']`.
 * Performs a full login, dismisses the passkey prompt, then persists
 * cookies + localStorage to .auth/user.json so later test runs skip the
 * login UI entirely.
 */

const { test: setup, expect } = require('@playwright/test');
const LoginPage = require('../../pages/auth/LoginPage');
const users = require('../../test-data/users.json');
const { AUTH_STATE_PATH } = require('../../utils/constants');

setup('authenticate as admin and save storage state', async ({ page }) => {
  const loginPage = new LoginPage(page);

  // ── Step 1: navigate and enter email ──────────────────────────────
  await loginPage.goto();
  await expect(loginPage.welcomeHeading).toBeVisible();

  await loginPage.enterEmail(users.admin.email);
  await expect(loginPage.continueButton).toBeEnabled();
  await loginPage.clickContinue();

  // ── Step 2: enter password ────────────────────────────────────────
  await expect(loginPage.loginHeading).toBeVisible();
  await loginPage.enterPassword(users.admin.password);
  await expect(loginPage.logInButton).toBeEnabled();
  await loginPage.clickLogIn();

  // ── Dismiss passkey prompt if it appears ─────────────────────────
  await loginPage.dismissPasskeyPrompt();

  // ── Verify we reached the dashboard ──────────────────────────────
  await page.waitForURL('**/dashboard', { timeout: 15_000 });
  await expect(
    page.getByRole('heading', { name: 'Dashboard', level: 1 })
  ).toBeVisible();

  // ── Persist session so subsequent projects reuse it ───────────────
  await page.context().storageState({ path: AUTH_STATE_PATH });
});
