const { expect } = require('@playwright/test');
const BasePage = require('../BasePage');

class LoginPage extends BasePage {
  constructor(page) {
    super(page);

    // ── Step 1: Email screen ──────────────────────────────────────────
    this.welcomeHeading   = page.getByRole('heading', { name: 'Welcome to EPD Commerce', level: 1 });
    this.emailInput       = page.getByRole('textbox',  { name: 'email@example.com' });
    this.continueButton   = page.getByRole('button',   { name: 'Continue', exact: true });
    this.googleButton     = page.getByRole('button',   { name: 'Continue with Google' });

    // ── Step 2: Password screen (existing user) ───────────────────────
    this.loginHeading          = page.getByRole('heading', { name: 'Log in', level: 1 });
    this.passwordInput         = page.getByRole('textbox', { name: 'Enter your password' });
    this.passwordToggleButton  = page.getByRole('textbox', { name: 'Enter your password' })
                                     .locator('..').getByRole('button');
    this.logInButton           = page.getByRole('button',  { name: 'Log In' });
    this.changeEmailButton     = page.getByRole('button',  { name: 'Change e-mail' });
    this.forgotPasswordButton  = page.getByRole('button',  { name: 'Forgot password?' });
    this.wrongCredentialsError = page.getByText("E-mail and password don't match");

    // ── Post-login: Passkey prompt ────────────────────────────────────
    this.passkeyHeading      = page.getByRole('heading', { name: 'Make your next login faster', level: 1 });
    this.setupPasskeyButton  = page.getByRole('button',  { name: 'Set up Passkey' });
    this.maybeLaterButton    = page.getByRole('button',  { name: 'Maybe later' });

    // ── New user: Registration screen ─────────────────────────────────
    this.createAccountHeading  = page.getByRole('heading', { name: 'Create your sandbox account', level: 1 });
    this.firstNameInput        = page.getByRole('textbox', { name: 'Enter your first name' });
    this.lastNameInput         = page.getByRole('textbox', { name: 'Enter your last name' });
    this.companyNameInput      = page.getByRole('textbox', { name: 'Enter your company name' });
    this.createPasswordInput   = page.getByRole('textbox', { name: 'Create a password' });
    this.termsCheckbox         = page.getByRole('checkbox', { name: 'I agree to Terms & Conditions' });
    this.createAccountButton   = page.getByRole('button',  { name: 'Create Account' });
  }

  // ── Navigation ────────────────────────────────────────────────────
  async goto() {
    await this.navigate('/auth');
  }

  // ── Step 1 actions ────────────────────────────────────────────────
  async enterEmail(email) {
    await this.emailInput.fill(email);
  }

  async clickContinue() {
    await this.continueButton.click();
  }

  async submitEmail(email) {
    await this.enterEmail(email);
    await this.clickContinue();
  }

  // ── Step 2 actions ────────────────────────────────────────────────
  async enterPassword(password) {
    await this.passwordInput.fill(password);
  }

  async clickLogIn() {
    await this.logInButton.click();
  }

  async clickForgotPassword() {
    await this.forgotPasswordButton.click();
  }

  async clickChangeEmail() {
    await this.changeEmailButton.click();
  }

  async togglePasswordVisibility() {
    await this.passwordToggleButton.click();
  }

  // ── Passkey prompt ─────────────────────────────────────────────────
  async dismissPasskeyPrompt() {
    try {
      await this.maybeLaterButton.waitFor({ state: 'visible', timeout: 4_000 });
      await this.maybeLaterButton.click();
    } catch {
      // passkey prompt did not appear
    }
  }

  // ── Composite flows ────────────────────────────────────────────────
  async loginWithCredentials(email, password) {
    await this.goto();
    await this.submitEmail(email);
    await this.enterPassword(password);
    await this.clickLogIn();
    await this.dismissPasskeyPrompt();
  }

  async loginWithGoogle() {
    await this.goto();
    await this.googleButton.click();
  }

  // ── Assertions ────────────────────────────────────────────────────
  async expectEmailStep() {
    await expect(this.welcomeHeading).toBeVisible();
    await expect(this.emailInput).toBeVisible();
    await expect(this.continueButton).toBeDisabled();
    await expect(this.googleButton).toBeVisible();
  }

  async expectPasswordStep(email) {
    await expect(this.loginHeading).toBeVisible();
    await expect(this.page.getByText(`Welcome back, ${email}`)).toBeVisible();
    await expect(this.passwordInput).toBeVisible();
    await expect(this.logInButton).toBeDisabled();
    await expect(this.forgotPasswordButton).toBeVisible();
    await expect(this.changeEmailButton).toBeVisible();
  }

  async expectWrongCredentialsError() {
    await expect(this.wrongCredentialsError).toBeVisible({ timeout: 8_000 });
  }

  async expectRegistrationStep(email) {
    await expect(this.createAccountHeading).toBeVisible();
    await expect(this.page.getByText(`Nice to meet you, ${email}`)).toBeVisible();
  }

  async expectDashboard() {
    await this.page.waitForURL('**/dashboard', { timeout: 15_000 });
    await expect(this.page.getByRole('heading', { name: 'Dashboard', level: 1 })).toBeVisible();
  }
}

module.exports = LoginPage;
