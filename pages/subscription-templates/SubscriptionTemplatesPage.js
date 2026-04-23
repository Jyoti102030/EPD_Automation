const { expect } = require('@playwright/test');
const BasePage = require('../BasePage');

class SubscriptionTemplatesPage extends BasePage {
  constructor(page) {
    super(page);

    // ── Page heading ──────────────────────────────────────────────────────
    this.pageHeading = page.getByRole('heading', { name: 'Subscription Templates', level: 1 });

    // ── Toolbar ────────────────────────────────────────────────────────────
    this.addTemplateButton = page.getByRole('button', { name: 'Add Subscription Template' });

    // ── Table ──────────────────────────────────────────────────────────────
    this.templatesTable = page.getByRole('table');

    // ── Onboarding overlay ─────────────────────────────────────────────────
    this.closeOnboardingButton = page.getByRole('button', { name: 'Close onboarding' });
  }

  // ── Navigation ──────────────────────────────────────────────────────────
  async goto() {
    await this.navigate('/subscription-templates');
    await expect(this.templatesTable).toBeVisible({ timeout: 15_000 });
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

  // ── Navigate to Add Template form ───────────────────────────────────────
  async openAddTemplateForm() {
    await this.addTemplateButton.click();
    await this.page.waitForURL('**/subscription-templates/add', { timeout: 10_000 });
  }

  // ── Table assertions ────────────────────────────────────────────────────
  async expectTemplateInTable(templateName) {
    await expect(
      this.templatesTable.getByRole('cell', { name: templateName, exact: true })
    ).toBeVisible({ timeout: 12_000 });
  }
}

module.exports = SubscriptionTemplatesPage;
