const { expect } = require('@playwright/test');
const BasePage = require('../BasePage');

class OrdersPage extends BasePage {
  constructor(page) {
    super(page);

    // ── Page heading ──────────────────────────────────────────────────────
    this.pageHeading = page.getByRole('heading', { name: 'Orders', level: 1 });

    // ── Toolbar ────────────────────────────────────────────────────────────
    this.addOrderButton  = page.getByRole('button', { name: 'Add order' });
    this.filtersButton   = page.getByRole('button', { name: 'Filters' });
    this.exportCsvButton = page.getByRole('button', { name: 'Export in CSV' });

    // ── Orders table ───────────────────────────────────────────────────────
    this.ordersTable = page.getByRole('table');

    // ── Onboarding overlay ────────────────────────────────────────────────
    this.closeOnboardingButton = page.getByRole('button', { name: 'Close onboarding' });
  }

  // ── Navigation ──────────────────────────────────────────────────────────
  async goto() {
    await this.navigate('/orders');
    await expect(this.ordersTable).toBeVisible({ timeout: 15_000 });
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

  // ── Navigate to Easy Charge ────────────────────────────────────────────
  async openAddOrder() {
    await this.addOrderButton.click();
    await this.page.waitForURL('**/easy-charge', { timeout: 10_000 });
  }

  // ── Table helpers ──────────────────────────────────────────────────────
  async expectOrderInTable(orderUniqueId) {
    await expect(
      this.ordersTable.getByRole('cell', { name: orderUniqueId, exact: true })
    ).toBeVisible({ timeout: 12_000 });
  }
}

module.exports = OrdersPage;
