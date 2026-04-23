const { expect } = require('@playwright/test');
const BasePage = require('../BasePage');

class AccountPage extends BasePage {
  constructor(page) {
    super(page);

    // ── Page heading ──────────────────────────────────────────────────────
    this.pageHeading = page.getByRole('heading', { name: 'Company Information', level: 1 });

    // ── Action buttons ─────────────────────────────────────────────────────
    this.editButton      = page.getByRole('button', { name: 'Edit' });
    this.addMethodButton = page.getByRole('button', { name: 'Add method' });

    // ── Section labels (static text markers) ──────────────────────────────
    this.contactsSection       = page.getByText('Contacts');
    this.paymentMethodsSection = page.getByText('Payment methods');
    this.paymentProvidersSection = page.getByText('Payment providers');
  }

  // ── Navigation ──────────────────────────────────────────────────────────
  async goto() {
    await this.navigate('/account');
    await expect(this.pageHeading).toBeVisible({ timeout: 15_000 });
  }

  // ── Assertions ─────────────────────────────────────────────────────────
  async expectPageStructure() {
    await expect(this.pageHeading).toBeVisible();
    await expect(this.editButton).toBeVisible();
    await expect(this.contactsSection).toBeVisible();
    await expect(this.paymentMethodsSection).toBeVisible();
  }
}

module.exports = AccountPage;
