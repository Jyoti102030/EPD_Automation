const { expect } = require('@playwright/test');
const BasePage = require('../BasePage');

class CustomersPage extends BasePage {
  constructor(page) {
    super(page);

    // ── Page heading ──────────────────────────────────────────────────────
    this.pageHeading = page.getByRole('heading', { name: 'Customers', level: 1 });

    // ── Toolbar ────────────────────────────────────────────────────────────
    this.addCustomerButton    = page.getByRole('button', { name: 'Add customer' });
    this.inviteCustomerButton = page.getByRole('button', { name: 'Invite customer' });

    // ── Customers table ────────────────────────────────────────────────────
    this.customersTable = page.getByRole('table');

    // ── Onboarding overlay (may appear on first visit) ─────────────────────
    this.closeOnboardingButton = page.getByRole('button', { name: 'Close onboarding' });
  }

  // ── Navigation ──────────────────────────────────────────────────────────
  async goto() {
    await this.navigate('/customers');
    await expect(this.customersTable).toBeVisible({ timeout: 15_000 });
  }

  // ── Onboarding ────────────────────────────────────────────────────────
  async dismissOnboardingIfPresent() {
    try {
      await this.closeOnboardingButton.waitFor({ state: 'visible', timeout: 3_000 });
      await this.closeOnboardingButton.click();
    } catch {
      // not present — fine
    }
  }

  // ── Navigation to add form ─────────────────────────────────────────────
  async openAddCustomerForm() {
    await this.addCustomerButton.click();
    await this.page.waitForURL('**/customers/add', { timeout: 10_000 });
  }

  // ── Table helpers ──────────────────────────────────────────────────────
  async expectCustomerInTable(fullName) {
    await expect(
      this.customersTable.getByRole('cell', { name: fullName })
    ).toBeVisible({ timeout: 12_000 });
  }

  async expectCustomerNotInTable(fullName) {
    await expect(
      this.customersTable.getByRole('cell', { name: fullName })
    ).not.toBeVisible();
  }

  async expectCustomerEmailInTable(email) {
    await expect(
      this.customersTable.getByRole('cell', { name: email, exact: true })
    ).toBeVisible({ timeout: 12_000 });
  }
}

module.exports = CustomersPage;
