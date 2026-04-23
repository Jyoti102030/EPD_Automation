const { expect } = require('@playwright/test');
const BasePage = require('../BasePage');

class DashboardPage extends BasePage {
  constructor(page) {
    super(page);

    // ── Page heading ──────────────────────────────────────────────────────
    this.pageHeading = page.getByRole('heading', { name: 'Dashboard', level: 1 });

    // ── Onboarding overlay ─────────────────────────────────────────────────
    this.closeOnboardingButton = page.getByRole('button', { name: 'Close onboarding' });

    // ── Period filter tabs ─────────────────────────────────────────────────
    // These are <div> elements (not buttons/links) — getByText is the right tool.
    this.mtdTab        = page.getByText('MTD',          { exact: true });
    this.last30DaysTab = page.getByText('Last 30 days', { exact: true });
    this.ytdTab        = page.getByText('YTD',          { exact: true });
    this.dateRangeTab  = page.getByText('Date Range',   { exact: true });

    // ── Date range button (e.g. "1 Apr – 23 Apr 2026") ────────────────────
    this.dateRangeButton = page.getByRole('button', {
      name: /\d+\s+\w+\s+–\s+\d+\s+\w+\s+\d{4}/,
    });

    // ── KPI card labels ────────────────────────────────────────────────────
    this.kpiRevenueLabel          = page.getByText('Revenue').first();
    this.kpiProductsSoldLabel     = page.getByText('Products sold');
    this.kpiSalesLabel            = page.getByText('Sales').first();
    this.kpiNewSubscriptionsLabel = page.getByText('New subscriptions').first();

    // ── Chart section headings ─────────────────────────────────────────────
    // "Revenue", "Sales", "New subscriptions" each appear twice:
    // once in the KPI row (index 0) and again as the chart title (index 1).
    this.revenueChartHeading  = page.getByText('Revenue').nth(1);
    this.salesChartHeading    = page.getByText('Sales').nth(1);
    this.newSubsChartHeading  = page.getByText('New subscriptions').nth(1);
    this.topProductsHeading   = page.getByText('Top products by revenue');
  }

  // ── Navigation ──────────────────────────────────────────────────────────
  async goto() {
    await this.navigate('/dashboard');
    await expect(this.pageHeading).toBeVisible({ timeout: 15_000 });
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

  // ── Period selection ────────────────────────────────────────────────────
  async selectPeriod(period) {
    const tabs = {
      mtd:       this.mtdTab,
      last30:    this.last30DaysTab,
      ytd:       this.ytdTab,
      dateRange: this.dateRangeTab,
    };
    await tabs[period].click();
  }

  async getDateRangeText() {
    return this.dateRangeButton.textContent();
  }

  // ── Composite assertions ────────────────────────────────────────────────
  async expectKpiCardsVisible() {
    await expect(this.kpiRevenueLabel).toBeVisible();
    await expect(this.kpiProductsSoldLabel).toBeVisible();
    await expect(this.kpiSalesLabel).toBeVisible();
    await expect(this.kpiNewSubscriptionsLabel).toBeVisible();
  }

  async expectPeriodTabsVisible() {
    await expect(this.mtdTab).toBeVisible();
    await expect(this.last30DaysTab).toBeVisible();
    await expect(this.ytdTab).toBeVisible();
    await expect(this.dateRangeTab).toBeVisible();
  }

  async expectChartsVisible() {
    await expect(this.revenueChartHeading).toBeVisible();
    await expect(this.salesChartHeading).toBeVisible();
    await expect(this.newSubsChartHeading).toBeVisible();
    await expect(this.topProductsHeading).toBeVisible();
  }
}

module.exports = DashboardPage;
