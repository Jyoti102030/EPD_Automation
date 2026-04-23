const { expect } = require('@playwright/test');
const BasePage = require('../BasePage');

class AddSubscriptionTemplatePage extends BasePage {
  constructor(page) {
    super(page);

    // ── Page heading ──────────────────────────────────────────────────────
    this.pageHeading = page.getByRole('heading', { name: 'Add Subscription Template', level: 1 });

    // ── General section fields ─────────────────────────────────────────────
    // Field names discovered from live DOM inspection.
    this.templateNameInput  = page.locator('input[name="planName"]');
    this.skuInput           = page.locator('input[name="planId"]');
    this.descriptionInput   = page.locator('textarea[name="planDescription"]');

    // Tags combobox is the first combobox inside the form (index 0).
    // Products combobox is the second (index 1).
    this.tagsInput     = page.locator('form').getByRole('combobox').nth(0);
    this.productsInput = page.locator('form').getByRole('combobox').nth(1);

    // ── Cadence section ────────────────────────────────────────────────────
    this.recurringIntervalRadio = page.getByRole('radio', { name: 'Recurring interval' });
    this.calendarBasedRadio     = page.getByRole('radio', { name: 'Calendar based' });
    this.neverEndsRadio         = page.getByRole('radio', { name: 'Never' });
    this.afterOccurrencesRadio  = page.getByRole('radio', { name: 'After occurrence(s)' });

    // ── Banner buttons ─────────────────────────────────────────────────────
    // Scoped to banner to avoid matching the list-page "Add Subscription Template" button.
    this.addTemplateButton = page.getByRole('banner').getByRole('button', { name: 'Add Subscription Template' });
    this.cancelButton      = page.getByRole('button', { name: 'Cancel' });
  }

  // ── Navigation ──────────────────────────────────────────────────────────
  async goto() {
    await this.navigate('/subscription-templates/add');
    await expect(this.pageHeading).toBeVisible();
  }

  // ── Fill product selector ────────────────────────────────────────────────
  async selectProduct(productName) {
    await this.productsInput.click();
    await this.page.getByRole('listbox').waitFor({ state: 'visible', timeout: 5_000 });
    await this.page.getByRole('option', { name: new RegExp(productName), exact: false }).first().click();
    await this.page.getByRole('listbox').waitFor({ state: 'hidden', timeout: 5_000 });
  }

  // ── Fill the form ────────────────────────────────────────────────────────
  async fillTemplateDetails({ name, description, productName }) {
    await this.templateNameInput.fill(name);
    // SKU auto-populates from the name — clear focus to trigger the fill
    await this.descriptionInput.click();
    await this.descriptionInput.fill(description);
    await this.selectProduct(productName);
  }

  // ── Submit ───────────────────────────────────────────────────────────────
  async submit() {
    const [response] = await Promise.all([
      this.page.waitForResponse(
        (res) => res.url().includes('/se-create-plan') && res.request().method() === 'POST',
        { timeout: 15_000 }
      ),
      this.addTemplateButton.click(),
    ]);

    if (!response.ok()) {
      const body = await response.text().catch(() => '(unreadable)');
      throw new Error(`Template creation API returned ${response.status()}: ${body}`);
    }

    // After success the app navigates back to the templates list
    await this.page.waitForURL(/\/subscription-templates$/, { timeout: 15_000 });
  }

  // ── Cancel ───────────────────────────────────────────────────────────────
  async cancel() {
    await this.cancelButton.click();
    await this.page.waitForURL(/\/subscription-templates$/, { timeout: 10_000 });
  }

  // ── Assertions ────────────────────────────────────────────────────────────
  async expectFormFields() {
    await expect(this.templateNameInput).toBeVisible();
    await expect(this.skuInput).toBeVisible();
    await expect(this.descriptionInput).toBeVisible();
    await expect(this.productsInput).toBeVisible();
    await expect(this.recurringIntervalRadio).toBeVisible();
    await expect(this.addTemplateButton).toBeVisible();
    await expect(this.cancelButton).toBeVisible();
  }

  async expectAddButtonDisabled() {
    await expect(this.addTemplateButton).toBeDisabled();
  }

  async expectAddButtonEnabled() {
    await expect(this.addTemplateButton).toBeEnabled();
  }
}

module.exports = AddSubscriptionTemplatePage;
