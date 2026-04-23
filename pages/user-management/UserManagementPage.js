const { expect } = require('@playwright/test');
const BasePage = require('../BasePage');

class UserManagementPage extends BasePage {
  constructor(page) {
    super(page);

    // ── Page heading ──────────────────────────────────────────────────────
    this.pageHeading = page.getByRole('heading', { name: 'User Management', level: 1 });

    // ── Toolbar ────────────────────────────────────────────────────────────
    this.addTeammateButton = page.getByRole('button', { name: 'Add teammate' });

    // ── Table ──────────────────────────────────────────────────────────────
    this.usersTable = page.getByRole('table');
  }

  // ── Navigation ──────────────────────────────────────────────────────────
  async goto() {
    await this.navigate('/user-management');
    await expect(this.pageHeading).toBeVisible({ timeout: 15_000 });
  }

  // ── Assertions ─────────────────────────────────────────────────────────
  async expectUserInTable(userName) {
    await expect(
      this.usersTable.getByRole('cell', { name: userName, exact: false })
    ).toBeVisible({ timeout: 10_000 });
  }
}

module.exports = UserManagementPage;
