const { expect } = require('@playwright/test');
const BasePage = require('../BasePage');

class AddCustomerPage extends BasePage {
  constructor(page) {
    super(page);

    // ── Page header ────────────────────────────────────────────────────────
    this.pageHeading = page.getByRole('heading', { name: 'Add customer', level: 1 });

    // ── Form inputs ────────────────────────────────────────────────────────
    this.firstNameInput  = page.getByRole('textbox', { name: 'First Name' });
    this.lastNameInput   = page.getByRole('textbox', { name: 'Last Name' });
    // Phone input identified by its format placeholder
    this.phoneInput      = page.getByPlaceholder('(XXX) XXX-XXXX');
    // Email / company identified by their placeholders
    this.emailInput      = page.getByPlaceholder('email@gmail.com');
    this.companyInput    = page.getByPlaceholder('Company name');
    // Country code — first combobox in the form (default "US (+1)")
    this.countryCodeSelect = page.locator('form').getByRole('combobox').first();

    // ── Banner action buttons (scoped to <banner> to avoid ambiguity) ──────
    this.addCustomerButton = page.getByRole('banner').getByRole('button', { name: 'Add customer' });
    this.cancelButton      = page.getByRole('button', { name: 'Cancel' });
  }

  // ── Navigation ──────────────────────────────────────────────────────────
  async goto() {
    await this.navigate('/customers/add');
    await expect(this.pageHeading).toBeVisible();
  }

  // ── Form filling ───────────────────────────────────────────────────────
  async fillCustomerDetails({ firstName, lastName, phone, email, company }) {
    await this.firstNameInput.fill(firstName);
    await this.lastNameInput.fill(lastName);
    await this.phoneInput.fill(phone);
    await this.emailInput.fill(email);

    if (company !== undefined) {
      await this.companyInput.fill(company);
    }
  }

  // ── Submit / cancel ────────────────────────────────────────────────────
  async submit() {
    const [response] = await Promise.all([
      this.page.waitForResponse(
        (res) => res.url().includes('/se-customer') && res.request().method() === 'POST',
        { timeout: 15_000 }
      ),
      this.addCustomerButton.click(),
    ]);

    if (!response.ok()) {
      const body = await response.text().catch(() => '(unreadable)');
      throw new Error(`Customer creation API returned ${response.status()}: ${body}`);
    }

    await this.page.waitForURL('**/customers', { timeout: 15_000 });
  }

  async cancel() {
    await this.cancelButton.click();
    await this.page.waitForURL('**/customers', { timeout: 10_000 });
  }

  // ── Assertions ─────────────────────────────────────────────────────────
  async expectFormFields() {
    await expect(this.firstNameInput).toBeVisible();
    await expect(this.lastNameInput).toBeVisible();
    await expect(this.countryCodeSelect).toBeVisible();
    await expect(this.phoneInput).toBeVisible();
    await expect(this.emailInput).toBeVisible();
    await expect(this.companyInput).toBeVisible();
    await expect(this.addCustomerButton).toBeVisible();
    await expect(this.cancelButton).toBeVisible();
  }
}

module.exports = AddCustomerPage;
