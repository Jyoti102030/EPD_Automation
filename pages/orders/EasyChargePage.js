const { expect } = require('@playwright/test');
const BasePage = require('../BasePage');

class EasyChargePage extends BasePage {
  constructor(page) {
    super(page);

    // ── Page header ────────────────────────────────────────────────────────
    this.pageHeading = page.getByRole('heading', { name: 'Easy Charge', level: 1 });

    // ── Customer section ───────────────────────────────────────────────────
    // The customer field is a combobox backed by input[name="customer"]
    this.customerInput = page.locator('input[name="customer"]');

    // ── Order-type radio group ─────────────────────────────────────────────
    this.customAmountRadio   = page.getByRole('radio', { name: 'Custom Amount' });
    this.sellProductsRadio   = page.getByRole('radio', { name: 'Sell Product(s)' });
    this.sellSubscriptionRadio = page.getByRole('radio', { name: 'Sell Subscription' });

    // ── Custom Amount fields ───────────────────────────────────────────────
    this.amountInput          = page.getByRole('textbox', { name: 'Set amount' });
    this.optionalProductInput = page.locator('input[name="productName"]');
    this.addShippingCheckbox  = page.getByRole('checkbox', { name: 'Add shipping details' });

    // ── Sell Product(s) fields ─────────────────────────────────────────────
    this.requiredProductInput = page.locator('input[name="product"]');

    // ── Summary panel ──────────────────────────────────────────────────────
    this.summaryCustomerHeading = page.getByRole('heading', { name: 'Customer', level: 5 });
    this.summaryProductsHeading = page.getByRole('heading', { name: 'Products', level: 5 });

    // ── Charge button ──────────────────────────────────────────────────────
    // exact: true prevents matching the "Discover Easy Charge" promo button
    // that renders on direct /easy-charge navigation (onboarding overlay).
    this.chargeButton = page.getByRole('button', { name: 'Charge', exact: true });
  }

  // ── Navigation ──────────────────────────────────────────────────────────
  async goto() {
    await this.navigate('/easy-charge');
    await expect(this.pageHeading).toBeVisible();
  }

  // ── Customer selection ─────────────────────────────────────────────────
  async selectCustomer(customerName) {
    await this.customerInput.click();
    await this.page.getByRole('listbox').waitFor({ state: 'visible', timeout: 5_000 });
    await this.page.getByRole('option', { name: customerName, exact: false }).first().click();
    // Wait for the listbox to close after selection
    await this.page.getByRole('listbox').waitFor({ state: 'hidden', timeout: 5_000 });
  }

  // ── Fill amount (Custom Amount mode) ─────────────────────────────────────
  async fillAmount(amount) {
    await this.amountInput.fill(String(amount));
  }

  // ── Switch order type ──────────────────────────────────────────────────
  async selectOrderType(type) {
    if (type === 'customAmount') {
      await this.customAmountRadio.click();
    } else if (type === 'product') {
      await this.sellProductsRadio.click();
    } else if (type === 'subscription') {
      await this.sellSubscriptionRadio.click();
    }
  }

  // ── Submit ─────────────────────────────────────────────────────────────
  async submit() {
    const [response] = await Promise.all([
      this.page.waitForResponse(
        (res) => res.url().includes('/se-easy-charge') && res.request().method() === 'POST',
        { timeout: 15_000 }
      ),
      this.chargeButton.click(),
    ]);

    if (!response.ok()) {
      const body = await response.text().catch(() => '(unreadable)');
      throw new Error(`Order creation API returned ${response.status()}: ${body}`);
    }

    await this.page.waitForURL(/payment-in-progress/, { timeout: 15_000 });
  }

  // ── Assertions ─────────────────────────────────────────────────────────
  async expectFormFields() {
    await expect(this.customerInput).toBeVisible();
    await expect(this.customAmountRadio).toBeVisible();
    await expect(this.sellProductsRadio).toBeVisible();
    await expect(this.sellSubscriptionRadio).toBeVisible();
    await expect(this.amountInput).toBeVisible();
    await expect(this.chargeButton).toBeVisible();
  }

  async expectChargeButtonDisabled() {
    await expect(this.chargeButton).toBeDisabled();
  }

  async expectChargeButtonEnabled() {
    await expect(this.chargeButton).toBeEnabled();
  }
}

module.exports = EasyChargePage;
