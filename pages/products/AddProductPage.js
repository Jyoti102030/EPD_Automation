const { expect } = require('@playwright/test');
const BasePage = require('../BasePage');

class AddProductPage extends BasePage {
  constructor(page) {
    super(page);

    // ── Page header ────────────────────────────────────────────────────
    this.pageHeading = page.getByRole('heading', { name: 'Add product', level: 1 });

    // ── Form inputs (keyed on name= attribute, most reliable) ─────────
    this.productNameInput    = page.locator('[name="productName"]');
    this.skuInput            = page.locator('[name="sku"]');
    // Scoped to textarea to avoid matching <meta name="description">
    this.descriptionInput    = page.locator('textarea[name="description"]');
    this.currencySelect      = page.locator('form select').first();
    this.priceInput          = page.locator('[name="price"]');
    this.requiresShipping    = page.getByRole('checkbox', { name: 'Requires shipping' });

    // ── Banner action buttons ──────────────────────────────────────────
    // Scoped to <banner> so we never confuse these with the dropdown
    this.addProductButton = page.getByRole('banner').getByRole('button', { name: 'Add product' });
    this.cancelButton     = page.getByRole('button', { name: 'Cancel' });
  }

  // ── Navigation ─────────────────────────────────────────────────────
  async goto() {
    await this.navigate('/products/add');
    await expect(this.pageHeading).toBeVisible();
  }

  // ── Form filling ────────────────────────────────────────────────────
  async fillProductDetails({ name, sku, description, price, currency = 'USD', requiresShipping = false }) {
    await this.productNameInput.fill(name);

    if (sku !== undefined) {
      await this.skuInput.clear();
      await this.skuInput.fill(sku);
    }

    await this.descriptionInput.fill(description);

    if (currency !== 'USD') {
      await this.currencySelect.selectOption(currency);
    }

    await this.priceInput.fill(String(price));

    if (requiresShipping) {
      await this.requiresShipping.check();
    }
  }

  // ── Submit / cancel ────────────────────────────────────────────────
  async submit() {
    await expect(this.addProductButton).toBeEnabled({ timeout: 5_000 });

    const [response] = await Promise.all([
      this.page.waitForResponse(
        (res) => res.url().includes('/se-product') && res.request().method() === 'POST',
        { timeout: 15_000 }
      ),
      this.addProductButton.click(),
    ]);

    if (!response.ok()) {
      const body = await response.text().catch(() => '(unreadable)');
      throw new Error(`Product creation API returned ${response.status()}: ${body}`);
    }

    await this.page.waitForURL('**/products', { timeout: 15_000 });
  }

  async cancel() {
    await this.cancelButton.click();
    await this.page.waitForURL('**/products', { timeout: 10_000 });
  }

  // ── Assertions ────────────────────────────────────────────────────
  async expectAddButtonDisabled() {
    await expect(this.addProductButton).toBeDisabled();
  }

  async expectAddButtonEnabled() {
    await expect(this.addProductButton).toBeEnabled();
  }

  async expectFormFields() {
    await expect(this.productNameInput).toBeVisible();
    await expect(this.skuInput).toBeVisible();
    await expect(this.descriptionInput).toBeVisible();
    await expect(this.currencySelect).toBeVisible();
    await expect(this.priceInput).toBeVisible();
    await expect(this.requiresShipping).toBeVisible();
    await expect(this.cancelButton).toBeVisible();
  }
}

module.exports = AddProductPage;
