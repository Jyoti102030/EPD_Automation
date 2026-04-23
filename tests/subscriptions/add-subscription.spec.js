/**
 * Subscriptions module — Add Subscription automation suite
 *
 * Covers:
 *   Add Manually (real API)
 *     1.  Subscriptions page loads with table and "Add subscription" button
 *     2.  "Add subscription" navigates to /subscriptions/add
 *     3.  Add Subscription form renders all required fields
 *     4.  "Add subscription" button is disabled until template + customer are selected
 *     5.  "Add subscription" button enables after template + customer are selected
 *     6.  Complete add-subscription flow → redirects to subscriptions list
 *     7.  Newly created subscription appears in the table
 *
 *   Mocked API
 *     8.  Mocked success (201) — API called with correct response body
 *     9.  Server error (500) keeps user on the add form
 */

const { test, expect } = require('../../fixtures');
const SubscriptionsPage    = require('../../pages/subscriptions/SubscriptionsPage');
const AddSubscriptionPage  = require('../../pages/subscriptions/AddSubscriptionPage');
const subscriptions        = require('../../test-data/subscriptions.json');
const {
  mockSubscriptionCreateSuccess,
  mockSubscriptionCreateFailure,
  clearSubscriptionMocks,
} = require('../../mocks/subscriptions.mock');

// ╔══════════════════════════════════════════════════════════════════════╗
// ║  Add Manually (real API)                                             ║
// ╚══════════════════════════════════════════════════════════════════════╝
test.describe('Subscriptions Module — Add Manually', () => {
  test.setTimeout(60_000);

  let subscriptionsPage;
  let addPage;

  test.beforeEach(async ({ page }) => {
    subscriptionsPage = new SubscriptionsPage(page);
    addPage           = new AddSubscriptionPage(page);
    await subscriptionsPage.goto();
    await subscriptionsPage.dismissOnboardingIfPresent();
  });

  // ── 1. Page loads ──────────────────────────────────────────────────────
  test('subscriptions page loads with table and Add subscription button', async () => {
    await expect(subscriptionsPage.subscriptionsTable).toBeVisible();
    await expect(subscriptionsPage.addSubscriptionButton).toBeVisible();
  });

  // ── 2. Navigate to form ────────────────────────────────────────────────
  test('"Add subscription" navigates to /subscriptions/add', async ({ page }) => {
    await subscriptionsPage.openAddSubscriptionForm();
    await expect(page).toHaveURL(/\/subscriptions\/add/);
    await expect(addPage.pageHeading).toBeVisible();
  });

  // ── 3. Form fields ─────────────────────────────────────────────────────
  test('Add Subscription form renders all required fields', async () => {
    await subscriptionsPage.openAddSubscriptionForm();
    await addPage.expectFormFields();
  });

  // ── 4. Button disabled on empty form ──────────────────────────────────
  test('"Add subscription" button is disabled before template and customer are selected', async () => {
    await subscriptionsPage.openAddSubscriptionForm();
    await addPage.expectAddButtonDisabled();
  });

  // ── 5. Button enables after both fields are filled ────────────────────
  test('"Add subscription" button enables after template and customer are selected', async () => {
    const s = subscriptions.starterWeeklySubscription;

    await subscriptionsPage.openAddSubscriptionForm();
    await addPage.selectTemplate(s.templateName);
    await addPage.selectCustomer(s.customerName);
    await addPage.expectAddButtonEnabled();
  });

  // ── 6. Full add-subscription flow ─────────────────────────────────────
  test('complete add-subscription flow redirects to subscriptions list', async ({ page }) => {
    const s = subscriptions.starterWeeklySubscription;

    await subscriptionsPage.openAddSubscriptionForm();
    await addPage.selectTemplate(s.templateName);
    await addPage.selectCustomer(s.customerName);
    await addPage.submit();

    await expect(page).toHaveURL(/\/subscriptions(\?|$)/);
  });

  // ── 7. Subscription visible in table ──────────────────────────────────
  test('newly created subscription appears in the subscriptions table', async ({ page }) => {
    const s = subscriptions.starterWeeklySubscription;

    await subscriptionsPage.openAddSubscriptionForm();
    await addPage.selectTemplate(s.templateName);
    await addPage.selectCustomer(s.customerName);
    await addPage.submit();

    // App redirects to /subscriptions?subscriptionId={uuid} — table is now visible
    await expect(page).toHaveURL(/\/subscriptions/);
    await subscriptionsPage.expectSubscriptionInTable(s.customerName, s.templateName);
  });
});

// ╔══════════════════════════════════════════════════════════════════════╗
// ║  Mocked API responses                                                ║
// ╚══════════════════════════════════════════════════════════════════════╝
test.describe('Subscriptions Module — Mocked API', () => {
  let addPage;

  // Navigate directly to /subscriptions/add to avoid the navigation-click
  // race that occurs when a route mock is registered before page transition.
  test.beforeEach(async ({ page }) => {
    addPage = new AddSubscriptionPage(page);
    await addPage.goto();
  });

  test.afterEach(async ({ page }) => {
    await clearSubscriptionMocks(page);
  });

  // ── 8. Mocked success — API called, response body verified ────────────
  // The app constructs its post-submit redirect from the real subscriptionId
  // returned by the backend; that secondary fetch is not mocked here.
  // URL-redirect behaviour is fully covered by real-API tests 6 & 7.
  test('mocked success (201) — subscription API is called with correct response body', async ({ page }) => {
    const s = subscriptions.mockSubscription;

    await mockSubscriptionCreateSuccess(page);
    await addPage.selectTemplate(s.templateName);
    await addPage.selectCustomer(s.customerName);

    const [response] = await Promise.all([
      page.waitForResponse(
        (res) => res.url().includes('/subscriptions-new') && res.request().method() === 'POST',
        { timeout: 15_000 }
      ),
      addPage.addSubscriptionButton.click(),
    ]);

    expect(response.status()).toBe(201);
    const body = await response.json();
    expect(body.success).toBe(true);
    expect(body.data.id).toBe('mock-sub-uuid-001');
    expect(body.data.status).toBe('active');
  });

  // ── 9. Server error keeps user on the add form ────────────────────────
  test('server error (500) keeps user on the Add Subscription form', async ({ page }) => {
    const s = subscriptions.mockSubscription;

    await mockSubscriptionCreateFailure(page, 500);
    await addPage.selectTemplate(s.templateName);
    await addPage.selectCustomer(s.customerName);

    await Promise.all([
      page.waitForResponse(
        (res) => res.url().includes('/subscriptions-new') && res.request().method() === 'POST',
        { timeout: 15_000 }
      ),
      addPage.addSubscriptionButton.click(),
    ]);

    // User must remain on the add form — no redirect on error
    await expect(page).toHaveURL(/\/subscriptions\/add/, { timeout: 5_000 });
  });
});
