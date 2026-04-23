/**
 * Mock helpers for the Dashboard module.
 *
 * The dashboard fires five parallel GETs on load:
 *   /se-dashboard-count        → KPI totals (Revenue, Sales, Products, Subscriptions)
 *   /se-dashboard-revenue      → daily revenue series for the chart
 *   /se-dashboard-transaction  → daily sales series for the chart
 *   /se-dashboard-subscription → daily new-subscription series for the chart
 *   /se-dashboard-five-product → top-5 products by revenue
 *
 * mockDashboardSuccess() stubs all five with deterministic data so tests
 * can assert specific values without depending on the live backend.
 */

const PATTERNS = {
  count:        '**/se-dashboard-count*',
  revenue:      '**/se-dashboard-revenue*',
  transaction:  '**/se-dashboard-transaction*',
  subscription: '**/se-dashboard-subscription*',
  fiveProduct:  '**/se-dashboard-five-product*',
};

// Shared series factory — one data point per day for 7 days
function makeSeries(name, baseValue = 100) {
  return {
    series: [
      {
        name,
        data: Array.from({ length: 7 }, (_, i) => ({
          x: `2026-04-0${i + 1}`,
          y: baseValue + i * 10,
        })),
      },
    ],
  };
}

async function mockDashboardSuccess(page) {
  // ── Count / KPI ─────────────────────────────────────────────────────────
  await page.route(PATTERNS.count, async (route) => {
    await route.fulfill({
      status:      200,
      contentType: 'application/json',
      body: JSON.stringify({
        success: true,
        data: {
          totalRevenue:          5000,
          customerCount:         20,
          subscriptionCount:     7,
          totalProductPurchased: 25,
          totalTransactions:     15,
        },
        timestamp: new Date().toISOString(),
      }),
    });
  });

  // ── Revenue chart ────────────────────────────────────────────────────────
  await page.route(PATTERNS.revenue, async (route) => {
    await route.fulfill({
      status:      200,
      contentType: 'application/json',
      body: JSON.stringify({
        success: true,
        data:    { data: makeSeries('Revenue', 200), error: null },
        timestamp: new Date().toISOString(),
      }),
    });
  });

  // ── Transaction / Sales chart ────────────────────────────────────────────
  await page.route(PATTERNS.transaction, async (route) => {
    await route.fulfill({
      status:      200,
      contentType: 'application/json',
      body: JSON.stringify({
        success: true,
        data:    { data: makeSeries('Sales', 3), error: null },
        timestamp: new Date().toISOString(),
      }),
    });
  });

  // ── New subscriptions chart ───────────────────────────────────────────────
  await page.route(PATTERNS.subscription, async (route) => {
    await route.fulfill({
      status:      200,
      contentType: 'application/json',
      body: JSON.stringify({
        success: true,
        data:    { data: makeSeries('New subscriptions', 1), error: null },
        timestamp: new Date().toISOString(),
      }),
    });
  });

  // ── Top 5 products ────────────────────────────────────────────────────────
  await page.route(PATTERNS.fiveProduct, async (route) => {
    await route.fulfill({
      status:      200,
      contentType: 'application/json',
      body: JSON.stringify({
        success: true,
        data: [
          { productId: 'mock-p1', name: 'Mock Product Alpha',   totalRevenue: 2000, images: [] },
          { productId: 'mock-p2', name: 'Mock Product Beta',    totalRevenue: 1500, images: [] },
          { productId: 'mock-p3', name: 'Mock Product Gamma',   totalRevenue: 800,  images: [] },
          { productId: 'mock-p4', name: 'Mock Product Delta',   totalRevenue: 500,  images: [] },
          { productId: 'mock-p5', name: 'Mock Product Epsilon', totalRevenue: 200,  images: [] },
        ],
        timestamp: new Date().toISOString(),
      }),
    });
  });
}

async function mockDashboardCountFailure(page, status = 500) {
  await page.route(PATTERNS.count, async (route) => {
    await route.fulfill({
      status,
      contentType: 'application/json',
      body: JSON.stringify({ success: false, error: 'Internal Server Error' }),
    });
  });
}

async function clearDashboardMocks(page) {
  await Promise.all(Object.values(PATTERNS).map((p) => page.unroute(p)));
}

module.exports = {
  mockDashboardSuccess,
  mockDashboardCountFailure,
  clearDashboardMocks,
};
