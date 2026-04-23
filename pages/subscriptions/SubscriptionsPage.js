const { expect } = require('@playwright/test');
const BasePage = require('../BasePage');

class SubscriptionsPage extends BasePage {
  constructor(page) {
    super(page);

    // ── Page heading ──────────────────────────────────────────────────────
    this.pageHeading = page.getByRole('heading', { name: 'Subscriptions', level: 1 });

    // ── Toolbar ────────────────────────────────────────────────────────────
    this.addSubscriptionButton = page.getByRole('button', { name: 'Add subscription' });

    // ── Table ──────────────────────────────────────────────────────────────
    this.subscriptionsTable = page.getByRole('table');

    // ── Onboarding overlay ─────────────────────────────────────────────────
    this.closeOnboardingButton = page.getByRole('button', { name: 'Close onboarding' });
  }

  // ── Navigation ──────────────────────────────────────────────────────────
  async goto() {
    await this.navigate('/subscriptions');
    await expect(this.subscriptionsTable).toBeVisible({ timeout: 15_000 });
  }

  // ── Onboarding ─────────────────────────────────────────────────────────
  async dismissOnboardingIfPresent() {
    try {
      await this.closeOnboardingButton.waitFor({ state: 'visible', timeout: 3_000 });
      await this.closeOnboardingButton.click();
    } catch {
      // not present — fine
    }
  }

  // ── Navigate to Add Subscription form ──────────────────────────────────
  async openAddSubscriptionForm() {
    await this.addSubscriptionButton.click();
    await this.page.waitForURL('**/subscriptions/add', { timeout: 10_000 });
  }

  // ── Table assertions ────────────────────────────────────────────────────
  async expectSubscriptionInTable(customerName, planName) {
    // .first() — multiple rows with the same customer+plan may exist from prior runs
    await expect(
      this.subscriptionsTable.getByRole('row', {
        name: new RegExp(`${customerName}.*${planName}|${planName}.*${customerName}`),
      }).first()
    ).toBeVisible({ timeout: 15_000 });
  }
}

module.exports = SubscriptionsPage;
