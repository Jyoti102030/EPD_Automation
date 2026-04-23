const { expect } = require('@playwright/test');
const BasePage = require('../BasePage');

class LoginSecurityPage extends BasePage {
  constructor(page) {
    super(page);

    // ── Page heading ──────────────────────────────────────────────────────
    this.pageHeading            = page.getByRole('heading', { name: 'Login & Security', level: 1 });
    this.passkeyManagementHeading = page.getByRole('heading', { name: 'Passkey Management', level: 2 });

    // ── Actions ────────────────────────────────────────────────────────────
    this.addPasskeyButton = page.getByRole('button', { name: '+ Add passkey' });
  }

  // ── Navigation ──────────────────────────────────────────────────────────
  async goto() {
    await this.navigate('/security');
    await expect(this.pageHeading).toBeVisible({ timeout: 15_000 });
  }
}

module.exports = LoginSecurityPage;
