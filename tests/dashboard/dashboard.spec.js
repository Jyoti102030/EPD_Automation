/**
 * Dashboard module — automation suite
 *
 * Covers:
 *   Real API
 *     1.  Dashboard page loads with correct heading
 *     2.  All 4 KPI card labels are visible (Revenue, Products sold, Sales, New subscriptions)
 *     3.  KPI cards show numeric values (non-empty)
 *     4.  All period filter tabs are visible (MTD, Last 30 days, YTD, Date Range)
 *     5.  MTD is the default active period — date range button shows current month
 *     6.  Switching to "Last 30 days" updates the date range button
 *     7.  Switching to "YTD" updates the date range to start of year
 *     8.  Revenue chart section is visible
 *     9.  Sales chart section is visible
 *     10. New subscriptions chart section is visible
 *     11. Top products by revenue section is visible with product names
 *
 *   Mocked API
 *     12. Dashboard renders KPI values from mocked count data
 *     13. Top-5 products section shows mocked product names
 *     14. KPI cards still render when count API returns 500 (graceful degradation)
 */

const { test, expect } = require('../../fixtures');
const DashboardPage = require('../../pages/dashboard/DashboardPage');
const {
  mockDashboardSuccess,
  mockDashboardCountFailure,
  clearDashboardMocks,
} = require('../../mocks/dashboard.mock');

// ╔══════════════════════════════════════════════════════════════════════╗
// ║  Real API                                                            ║
// ╚══════════════════════════════════════════════════════════════════════╝
test.describe('Dashboard — Real API', () => {
  test.setTimeout(60_000);

  let dash;

  test.beforeEach(async ({ page }) => {
    dash = new DashboardPage(page);
    await dash.goto();
    await dash.dismissOnboardingIfPresent();
  });

  // ── 1. Page heading ────────────────────────────────────────────────────
  test('dashboard page loads with correct heading', async () => {
    await expect(dash.pageHeading).toBeVisible();
  });

  // ── 2. KPI card labels ─────────────────────────────────────────────────
  test('all 4 KPI card labels are visible', async () => {
    await dash.expectKpiCardsVisible();
  });

  // ── 3. KPI values are populated ────────────────────────────────────────
  test('KPI cards show non-empty numeric values', async ({ page }) => {
    // DOM structure: card(grandparent) > labelRow > labelText | valueText(sibling)
    // Go up two levels from the label text to reach the card container that
    // holds both the label and its adjacent value node.
    for (const label of ['Revenue', 'Products sold', 'Sales', 'New subscriptions']) {
      const text = await page.getByText(label).first().locator('../..').textContent();
      expect(text).toMatch(/\d/);
    }
  });

  // ── 4. Period filter tabs ──────────────────────────────────────────────
  test('all period filter tabs are visible', async () => {
    await dash.expectPeriodTabsVisible();
  });

  // ── 5. MTD is the default — date button shows current month ───────────
  test('MTD is the default period and date range button shows current month', async () => {
    const text = await dash.getDateRangeText();
    // MTD range ends today; the text contains the current month abbreviation
    const currentMonth = new Date().toLocaleString('en-US', { month: 'short' }); // e.g. "Apr"
    expect(text).toContain(currentMonth);
    expect(text).toMatch(/\d+\s+\w+\s+–\s+\d+\s+\w+\s+\d{4}/); // "D Mon – D Mon YYYY"
  });

  // ── 6. Last 30 days tab updates the date range ─────────────────────────
  test('"Last 30 days" tab updates the date range button to a 30-day window', async () => {
    const before = await dash.getDateRangeText();
    await dash.selectPeriod('last30');
    const after = await dash.getDateRangeText();
    // The date range button text should have changed
    expect(after).not.toBe(before);
    expect(after).toMatch(/\d+\s+\w+\s+–\s+\d+\s+\w+\s+\d{4}/);
  });

  // ── 7. YTD tab sets range from 1 Jan ──────────────────────────────────
  test('"YTD" tab sets date range from 1 Jan of the current year', async () => {
    await dash.selectPeriod('ytd');
    const text = await dash.getDateRangeText();
    const currentYear = new Date().getFullYear().toString();
    expect(text).toContain('Jan');
    expect(text).toContain(currentYear);
  });

  // ── 8–10. Chart sections ───────────────────────────────────────────────
  test('Revenue, Sales and New subscriptions chart sections are visible', async () => {
    await dash.expectChartsVisible();
  });

  // ── 11. Top products ───────────────────────────────────────────────────
  test('Top products by revenue section shows product names', async ({ page }) => {
    await expect(dash.topProductsHeading).toBeVisible();
    // Product names appear in both a legend list and the chart bars — use .first()
    await expect(page.getByText('Enterprise License').first()).toBeVisible({ timeout: 10_000 });
  });
});

// ╔══════════════════════════════════════════════════════════════════════╗
// ║  Mocked API                                                          ║
// ╚══════════════════════════════════════════════════════════════════════╝
test.describe('Dashboard — Mocked API', () => {
  let dash;

  // Navigate directly to /dashboard with mocks already in place so every
  // API call on page-load returns the mock rather than hitting the network.
  test.afterEach(async ({ page }) => {
    await clearDashboardMocks(page);
  });

  // ── 12. KPI values from mocked count data ─────────────────────────────
  test('KPI cards display values returned by the mocked count API', async ({ page }) => {
    dash = new DashboardPage(page);
    await mockDashboardSuccess(page);
    await dash.goto();
    await dash.dismissOnboardingIfPresent();

    // Mock returns: subscriptionCount=7, totalProductPurchased=25, totalTransactions=15
    // These are plain integers — no formatting applied.
    await expect(page.getByText('7')).toBeVisible({ timeout: 10_000 });
    await expect(page.getByText('25')).toBeVisible({ timeout: 10_000 });
    await expect(page.getByText('15')).toBeVisible({ timeout: 10_000 });

    // All KPI labels must still be present
    await dash.expectKpiCardsVisible();
  });

  // ── 13. Top-5 products shows mocked product names ─────────────────────
  test('Top products section renders mocked product names', async ({ page }) => {
    dash = new DashboardPage(page);
    await mockDashboardSuccess(page);
    await dash.goto();
    await dash.dismissOnboardingIfPresent();

    // Product names render in two nodes (legend + chart bar label) — use .first()
    await expect(page.getByText('Mock Product Alpha').first()).toBeVisible({ timeout: 10_000 });
    await expect(page.getByText('Mock Product Beta').first()).toBeVisible({ timeout: 10_000 });
  });

  // ── 14. Count API failure — page structure remains intact ──────────────
  test('page structure remains intact when count API returns 500', async ({ page }) => {
    dash = new DashboardPage(page);
    // Only mock the count endpoint to fail; let the rest succeed via real API.
    await mockDashboardCountFailure(page, 500);
    await dash.goto();
    await dash.dismissOnboardingIfPresent();

    // The page heading and period tabs must still render — layout is not broken
    await expect(dash.pageHeading).toBeVisible();
    await dash.expectPeriodTabsVisible();
    await expect(dash.dateRangeButton).toBeVisible();
  });
});
