const { expect } = require('@playwright/test');
const BasePage = require('../BasePage');

class ProductsPage extends BasePage {
  constructor(page) {
    super(page);

    // ── Page heading & stats ───────────────────────────────────────────
    this.pageHeading         = page.getByText('Products', { exact: true }).first();
    this.activeProductsLabel = page.getByText('Active Products');

    // ── Toolbar ────────────────────────────────────────────────────────
    this.addProductButton         = page.getByRole('button', { name: 'Add product' });
    this.importFromWebsiteButton  = page.getByRole('button', { name: 'Import from website' });
    this.filtersButton            = page.getByRole('button', { name: 'Filters' });

    // ── Dropdown menu (opens after clicking Add product) ──────────────
    this.addManuallyMenuItem    = page.getByRole('menuitem', { name: 'Add manually' });
    this.addThroughUrlMenuItem  = page.getByRole('menuitem', { name: 'Add through URL' });

    // ── Add through URL dialog ─────────────────────────────────────────
    this.urlDialog            = page.getByRole('dialog', { name: 'Paste product link' });
    this.urlInput             = this.urlDialog.getByRole('textbox');
    this.urlDialogAddButton   = this.urlDialog.getByRole('button', { name: 'Add product' });
    this.urlDialogCancelButton = this.urlDialog.getByRole('button', { name: 'Cancel' });

    // ── Products table ────────────────────────────────────────────────
    this.productsTable = page.getByRole('table');

    // ── Onboarding overlay (appears on first visit, blocks clicks) ────
    this.closeOnboardingButton = page.getByRole('button', { name: 'Close onboarding' });
  }

  // ── Navigation ─────────────────────────────────────────────────────
  async goto() {
    await this.navigate('/products');
    await expect(this.productsTable).toBeVisible({ timeout: 15_000 });
  }

  // ── Onboarding ─────────────────────────────────────────────────────
  async dismissOnboardingIfPresent() {
    try {
      await this.closeOnboardingButton.waitFor({ state: 'visible', timeout: 3_000 });
      await this.closeOnboardingButton.click();
    } catch {
      // not present — fine
    }
  }

  // ── Add product dropdown ────────────────────────────────────────────
  async openAddManuallyForm() {
    await this.addProductButton.click();
    await expect(this.addManuallyMenuItem).toBeVisible();
    await this.addManuallyMenuItem.click();
    await this.page.waitForURL('**/products/add', { timeout: 10_000 });
  }

  async openAddThroughUrlDialog() {
    await this.addProductButton.click();
    await expect(this.addThroughUrlMenuItem).toBeVisible();
    await this.addThroughUrlMenuItem.click();
    await expect(this.urlDialog).toBeVisible();
  }

  // ── URL dialog actions ─────────────────────────────────────────────
  async fillAndSubmitProductUrl(url) {
    await this.urlInput.fill(url);
    await expect(this.urlDialogAddButton).toBeEnabled();
    await this.urlDialogAddButton.click();
  }

  async cancelUrlDialog() {
    await this.urlDialogCancelButton.click();
    await expect(this.urlDialog).not.toBeVisible();
  }

  // ── Table helpers ──────────────────────────────────────────────────
  async expectProductInTable(productName) {
    await expect(
      this.productsTable.getByRole('cell', { name: productName })
    ).toBeVisible({ timeout: 12_000 });
  }

  async expectProductNotInTable(productName) {
    await expect(
      this.productsTable.getByRole('cell', { name: productName })
    ).not.toBeVisible();
  }

  async getActiveProductsCount() {
    // The count sits as a sibling element next to the "Active Products" label
    const countEl = this.activeProductsLabel
      .locator('../..')
      .locator('div')
      .filter({ hasText: /^\d+$/ })
      .first();
    const text = await countEl.textContent();
    return parseInt(text.trim(), 10);
  }
}

module.exports = ProductsPage;
