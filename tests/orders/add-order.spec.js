/**
 * Orders module — Add Order automation suite
 *
 * Covers:
 *   Add Manually (real API)
 *     1.  Orders page loads with table and "Add order" button
 *     2.  "Add order" navigates to /easy-charge
 *     3.  Easy Charge form renders all required fields
 *     4.  Charge button is disabled when form is empty
 *     5.  Charge button enables after customer + amount are filled
 *     6.  Complete custom-amount order → payment-in-progress confirms creation
 *     7.  Order unique ID appears in the orders table after creation
 *
 *   Mocked API
 *     8.  Mocked success (201) — charge API called, response body matches contract
 *     9.  Server error (500) keeps user on the Easy Charge form
 */

const { test, expect } = require('../../fixtures');
const OrdersPage          = require('../../pages/orders/OrdersPage');
const EasyChargePage      = require('../../pages/orders/EasyChargePage');
const PaymentConfirmPage  = require('../../pages/orders/PaymentConfirmPage');
const orders              = require('../../test-data/orders.json');
const {
  mockOrderCreateSuccess,
  mockOrderCreateFailure,
  clearOrderMocks,
} = require('../../mocks/orders.mock');

// ╔══════════════════════════════════════════════════════════════════════╗
// ║  Add Manually (real API)                                             ║
// ╚══════════════════════════════════════════════════════════════════════╝
test.describe('Orders Module — Add Manually', () => {
  test.setTimeout(60_000);

  let ordersPage;
  let easyChargePage;
  let paymentPage;

  test.beforeEach(async ({ page }) => {
    ordersPage     = new OrdersPage(page);
    easyChargePage = new EasyChargePage(page);
    paymentPage    = new PaymentConfirmPage(page);
    await ordersPage.goto();
    await ordersPage.dismissOnboardingIfPresent();
  });

  // ── 1. Page loads ──────────────────────────────────────────────────────
  test('orders page loads with table and Add order button', async () => {
    await expect(ordersPage.ordersTable).toBeVisible();
    await expect(ordersPage.addOrderButton).toBeVisible();
  });

  // ── 2. Navigate to Easy Charge ─────────────────────────────────────────
  test('"Add order" navigates to /easy-charge', async ({ page }) => {
    await ordersPage.openAddOrder();
    await expect(page).toHaveURL(/\/easy-charge/);
    await expect(easyChargePage.pageHeading).toBeVisible();
  });

  // ── 3. Form fields present ─────────────────────────────────────────────
  test('Easy Charge form renders all required fields', async () => {
    await ordersPage.openAddOrder();
    await easyChargePage.expectFormFields();
  });

  // ── 4. Charge button disabled on empty form ────────────────────────────
  test('Charge button is disabled when no customer or amount is set', async () => {
    await ordersPage.openAddOrder();
    await easyChargePage.expectChargeButtonDisabled();
  });

  // ── 5. Charge button enables after filling required fields ─────────────
  test('Charge button enables after customer and amount are filled', async () => {
    const o = orders.customAmountOrder;

    await ordersPage.openAddOrder();
    await easyChargePage.selectCustomer(o.customerName);
    await easyChargePage.fillAmount(o.amount);
    await easyChargePage.expectChargeButtonEnabled();
  });

  // ── 6. Full order flow → payment confirmation ──────────────────────────
  test('complete custom-amount order shows payment-in-progress confirmation', async ({ page }) => {
    const o = orders.customAmountOrder;

    await ordersPage.openAddOrder();
    await easyChargePage.selectCustomer(o.customerName);
    await easyChargePage.fillAmount(o.amount);
    await easyChargePage.submit();

    await paymentPage.expectOrderCreated();
    await expect(page).toHaveURL(/payment-in-progress/);
  });

  // ── 7. Order unique ID appears in the orders table ─────────────────────
  test('order unique ID is visible in the orders table after creation', async ({ page }) => {
    const o = orders.customAmountOrder;

    await ordersPage.openAddOrder();
    await easyChargePage.selectCustomer(o.customerName);
    await easyChargePage.fillAmount(o.amount);
    await easyChargePage.submit();

    // Extract the short unique ID the app placed in the URL query string
    const orderUniqueId = paymentPage.getOrderUniqueId();
    expect(orderUniqueId).toBeTruthy();

    // Navigate back to the orders list and confirm the row is there
    await page.goto('/orders');
    await ordersPage.dismissOnboardingIfPresent();
    await ordersPage.expectOrderInTable(orderUniqueId);
  });
});

// ╔══════════════════════════════════════════════════════════════════════╗
// ║  Mocked API responses                                                ║
// ╚══════════════════════════════════════════════════════════════════════╝
test.describe('Orders Module — Mocked API', () => {
  let easyChargePage;
  let paymentPage;

  // Navigate directly to /easy-charge to avoid the navigation-click race
  // that can redirect back to the orders list when a route mock is already
  // registered before the page transition completes.
  test.beforeEach(async ({ page }) => {
    easyChargePage = new EasyChargePage(page);
    paymentPage    = new PaymentConfirmPage(page);
    await easyChargePage.goto();
  });

  test.afterEach(async ({ page }) => {
    await clearOrderMocks(page);
  });

  // ── 8. Mocked success — API call is made and 201 is returned ─────────
  // The app makes a follow-up fetch using the real order ID to build the
  // payment-in-progress redirect URL; that secondary call is not mocked,
  // so URL-redirect assertions are covered by the real-API tests (7 & 8).
  // This test verifies the charge endpoint is hit and the response body
  // matches the expected contract.
  test('mocked success (201) — charge API is called with correct response body', async ({ page }) => {
    const o = orders.mockOrder;

    await mockOrderCreateSuccess(page);
    await easyChargePage.selectCustomer(o.customerName);
    await easyChargePage.fillAmount(o.amount);

    const [response] = await Promise.all([
      page.waitForResponse(
        (res) => res.url().includes('/se-easy-charge') && res.request().method() === 'POST',
        { timeout: 15_000 }
      ),
      easyChargePage.chargeButton.click(),
    ]);

    expect(response.status()).toBe(201);
    const body = await response.json();
    expect(body.success).toBe(true);
    expect(body.data.order.orderId).toBe('MOCKORD01');
    expect(body.data.transaction.status).toBe('SUCCESS');
  });

  // ── 9. Server error keeps user on Easy Charge form ────────────────────
  test('server error (500) keeps user on the Easy Charge form', async ({ page }) => {
    const o = orders.mockOrder;

    await mockOrderCreateFailure(page, 500);
    await easyChargePage.selectCustomer(o.customerName);
    await easyChargePage.fillAmount(o.amount);

    await Promise.all([
      page.waitForResponse(
        (res) => res.url().includes('/se-easy-charge') && res.request().method() === 'POST',
        { timeout: 15_000 }
      ),
      easyChargePage.chargeButton.click(),
    ]);

    // User must remain on the Easy Charge form — no redirect on error
    await expect(page).toHaveURL(/\/easy-charge/, { timeout: 5_000 });
  });
});
