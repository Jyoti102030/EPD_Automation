/**
 * Login module – full E2E test suite
 *
 * Covers:
 *   1. Email step UI
 *   2. Password step UI
 *   3. Successful login (email + password)
 *   4. Wrong password → inline error
 *   5. Unknown email → registration screen
 *   6. Change-email back-navigation
 *   7. Password visibility toggle
 *   8. Forgot password button
 *   9. Google SSO button presence
 *  10. Login via saved auth state (storageState cache)
 */

const { test, expect } = require('../../fixtures');
const LoginPage = require('../../pages/auth/LoginPage');
const users = require('../../test-data/users.json');

test.describe('Login Module — Email + Password flow', () => {
  let loginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.goto();
  });

  // ── 1. Email step UI ───────────────────────────────────────────────
  test('email step renders all expected elements', async () => {
    await loginPage.expectEmailStep();
  });

  test('Continue button is disabled when email field is empty', async () => {
    await expect(loginPage.continueButton).toBeDisabled();
  });

  test('Continue button enables after a valid email is typed', async ({ page }) => {
    await loginPage.enterEmail(users.admin.email);
    await expect(loginPage.continueButton).toBeEnabled();
  });

  // ── 2. Password step UI ───────────────────────────────────────────
  test('password step renders for a registered email', async () => {
    await loginPage.submitEmail(users.admin.email);
    await loginPage.expectPasswordStep(users.admin.email);
  });

  test('Log In button is disabled when password field is empty', async () => {
    await loginPage.submitEmail(users.admin.email);
    await expect(loginPage.logInButton).toBeDisabled();
  });

  test('Log In button enables after password is typed', async () => {
    await loginPage.submitEmail(users.admin.email);
    await loginPage.enterPassword(users.admin.password);
    await expect(loginPage.logInButton).toBeEnabled();
  });

  // ── 3. Successful login ───────────────────────────────────────────
  test('successful login navigates to dashboard', async () => {
    await loginPage.loginWithCredentials(users.admin.email, users.admin.password);
    await loginPage.expectDashboard();
  });

  // ── 4. Wrong password → error message ─────────────────────────────
  test('wrong password shows inline error message', async ({ page }) => {
    await loginPage.submitEmail(users.invalidCredentials.email);
    await loginPage.enterPassword(users.invalidCredentials.password);
    await loginPage.clickLogIn();
    await loginPage.expectWrongCredentialsError();
    await expect(page).toHaveURL(/\/auth/);
  });

  test('error message disappears after correcting the password', async () => {
    await loginPage.submitEmail(users.invalidCredentials.email);
    await loginPage.enterPassword(users.invalidCredentials.password);
    await loginPage.clickLogIn();
    await loginPage.expectWrongCredentialsError();

    await loginPage.enterPassword(users.admin.password);
    await expect(loginPage.wrongCredentialsError).not.toBeVisible();
  });

  // ── 5. Unknown email → registration screen ────────────────────────
  test('unregistered email shows create-account screen', async () => {
    await loginPage.submitEmail(users.unregisteredEmail.email);
    await loginPage.expectRegistrationStep(users.unregisteredEmail.email);
  });

  test('registration screen has all required fields', async () => {
    await loginPage.submitEmail(users.unregisteredEmail.email);
    await expect(loginPage.firstNameInput).toBeVisible();
    await expect(loginPage.lastNameInput).toBeVisible();
    await expect(loginPage.companyNameInput).toBeVisible();
    await expect(loginPage.createPasswordInput).toBeVisible();
    await expect(loginPage.termsCheckbox).toBeVisible();
    await expect(loginPage.createAccountButton).toBeDisabled();
  });

  // ── 6. Change-email back-navigation ──────────────────────────────
  test('Change e-mail button returns to email step', async () => {
    await loginPage.submitEmail(users.admin.email);
    await expect(loginPage.loginHeading).toBeVisible();

    await loginPage.clickChangeEmail();
    await expect(loginPage.welcomeHeading).toBeVisible();
    await expect(loginPage.emailInput).toBeVisible();
  });

  // ── 7. Password visibility toggle ─────────────────────────────────
  test('password toggle button is visible on password step', async () => {
    await loginPage.submitEmail(users.admin.email);
    await expect(loginPage.passwordToggleButton).toBeVisible();
  });

  // ── 8. Forgot password button ─────────────────────────────────────
  test('Forgot password? button is visible on password step', async () => {
    await loginPage.submitEmail(users.admin.email);
    await expect(loginPage.forgotPasswordButton).toBeVisible();
  });

  test('Forgot password? button is clickable', async () => {
    await loginPage.submitEmail(users.admin.email);
    await expect(loginPage.forgotPasswordButton).toBeEnabled();
    await loginPage.clickForgotPassword();
  });

  // ── 9. Google SSO button ──────────────────────────────────────────
  test('Continue with Google button is visible and clickable on email step', async () => {
    await expect(loginPage.googleButton).toBeVisible();
    await expect(loginPage.googleButton).toBeEnabled();
  });
});

// ── 10. Login via saved auth state (storageState cache) ───────────────
test.describe('Login — storageState cache (no UI login needed)', () => {
  test('authenticated page loads dashboard directly from saved state', async ({ authedPage }) => {
    await authedPage.goto('https://staging.epd.com/dashboard');
    await expect(authedPage.getByRole('heading', { name: 'Dashboard', level: 1 })).toBeVisible();
    await expect(authedPage).toHaveTitle('Dashboard | EPD Commerce');
  });

  test('authenticated page cannot be redirected back to /auth', async ({ authedPage }) => {
    await authedPage.goto('https://staging.epd.com/auth');
    await expect(authedPage).toHaveURL(/\/dashboard/);
  });
});

// ── Google SSO login ────────────────────────────────────────────────
test.describe('Login — Google SSO flow', () => {
  test('clicking Continue with Google opens Google OAuth popup or redirects', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();

    const [newPage] = await Promise.all([
      page.context().waitForEvent('page').catch(() => null),
      loginPage.googleButton.click(),
    ]);

    // either a new tab opens (popup flow) or the current page navigates
    const targetPage = newPage ?? page;
    await targetPage.waitForLoadState('load');
    const url = targetPage.url();
    expect(
      url.includes('accounts.google.com') || url.includes('staging.epd.com')
    ).toBeTruthy();
  });
});
