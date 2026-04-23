const { expect } = require('@playwright/test');
const BasePage = require('../BasePage');

class AddSubscriptionPage extends BasePage {
  constructor(page) {
    super(page);

    // ── Page heading ──────────────────────────────────────────────────────
    this.pageHeading = page.getByRole('heading', { name: 'Add subscription', level: 1 });

    // ── Subscription template picker ───────────────────────────────────────
    // The "…" is the actual Unicode ellipsis character (U+2026) from the DOM.
    this.templateInput = page.getByRole('combobox', { name: 'Find a subscription template…' });

    // ── Customer picker ────────────────────────────────────────────────────
    this.customerInput = page.getByRole('combobox', { name: 'Find a customer…' });

    // ── Cadence fields ─────────────────────────────────────────────────────
    this.startDateInput          = page.getByRole('textbox', { name: 'YYYY-MM-DD' });
    this.recurringIntervalRadio  = page.getByRole('radio',   { name: 'Recurring interval' });
    this.calendarBasedRadio      = page.getByRole('radio',   { name: 'Calendar based' });
    this.neverEndsRadio          = page.getByRole('radio',   { name: 'Never' });
    this.afterOccurrencesRadio   = page.getByRole('radio',   { name: 'After occurrence(s)' });
    this.onSetDateRadio          = page.getByRole('radio',   { name: 'On set date' });

    // ── Banner buttons ─────────────────────────────────────────────────────
    // Scoped to banner to distinguish from the list-page "Add subscription" button.
    this.addSubscriptionButton = page.getByRole('banner').getByRole('button', { name: 'Add subscription' });
    this.cancelButton          = page.getByRole('button', { name: 'Cancel' });
  }

  // ── Navigation ──────────────────────────────────────────────────────────
  async goto() {
    await this.navigate('/subscriptions/add');
    await expect(this.pageHeading).toBeVisible();
  }

  // ── Select subscription template ────────────────────────────────────────
  async selectTemplate(templateName) {
    await this.templateInput.click();
    await this.page.getByRole('listbox').waitFor({ state: 'visible', timeout: 5_000 });
    await this.page.getByRole('option', { name: templateName, exact: true }).click();
    await this.page.getByRole('listbox').waitFor({ state: 'hidden', timeout: 5_000 });
  }

  // ── Select customer ─────────────────────────────────────────────────────
  async selectCustomer(customerName) {
    await this.customerInput.click();
    await this.page.getByRole('listbox').waitFor({ state: 'visible', timeout: 5_000 });
    await this.page.getByRole('option', { name: customerName, exact: false }).first().click();
    await this.page.getByRole('listbox').waitFor({ state: 'hidden', timeout: 5_000 });
  }

  // ── Submit form ──────────────────────────────────────────────────────────
  async submit() {
    const [response] = await Promise.all([
      this.page.waitForResponse(
        (res) => res.url().includes('/subscriptions-new') && res.request().method() === 'POST',
        { timeout: 15_000 }
      ),
      this.addSubscriptionButton.click(),
    ]);

    if (!response.ok()) {
      const body = await response.text().catch(() => '(unreadable)');
      throw new Error(`Subscription creation API returned ${response.status()}: ${body}`);
    }

    // After success the app redirects to /subscriptions?subscriptionId={uuid}
    await this.page.waitForURL(/\/subscriptions(\?|$)/, { timeout: 15_000 });
  }

  // ── Cancel ───────────────────────────────────────────────────────────────
  async cancel() {
    await this.cancelButton.click();
    await this.page.waitForURL(/\/subscriptions$/, { timeout: 10_000 });
  }

  // ── Assertions ────────────────────────────────────────────────────────────
  async expectFormFields() {
    await expect(this.templateInput).toBeVisible();
    await expect(this.customerInput).toBeVisible();
    await expect(this.startDateInput).toBeVisible();
    await expect(this.recurringIntervalRadio).toBeVisible();
    await expect(this.calendarBasedRadio).toBeVisible();
    await expect(this.addSubscriptionButton).toBeVisible();
    await expect(this.cancelButton).toBeVisible();
  }

  async expectAddButtonDisabled() {
    await expect(this.addSubscriptionButton).toBeDisabled();
  }

  async expectAddButtonEnabled() {
    await expect(this.addSubscriptionButton).toBeEnabled();
  }
}

module.exports = AddSubscriptionPage;
