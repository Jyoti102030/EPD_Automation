/**
 * Customers module — Add Customer automation suite
 *
 * Covers:
 *   Add Manually
 *     1.  Customers page loads with table and action buttons
 *     2.  "Add customer" navigates to /customers/add
 *     3.  Add Customer form renders all required fields
 *     4.  Complete add-manually flow → customer visible in table
 *     5.  Cancel returns to customers list without adding
 *
 *   Mocked API
 *     6.  Successful add (mocked) redirects to customers list
 *     7.  Duplicate email (mocked 422) keeps user on the add form
 *     8.  Server error (mocked 500) keeps user on the add form
 */

const { test, expect } = require('../../fixtures');
const CustomersPage    = require('../../pages/customers/CustomersPage');
const AddCustomerPage  = require('../../pages/customers/AddCustomerPage');
const customers        = require('../../test-data/customers.json');
const {
  mockCustomerCreateSuccess,
  mockCustomerCreateDuplicate,
  mockCustomerServerError,
  clearCustomerMocks,
} = require('../../mocks/customers.mock');

// ── Unique suffix so parallel runs never collide ───────────────────────
const RUN_ID = Date.now();

// ── Helper: build a unique customer dataset for this run ─────────────────
// Email and phone are made unique; name fields reject digits.
// Phone: '5' + last 9 digits of RUN_ID → valid 10-digit US number.
function uniqueCustomer(base) {
  return {
    ...base,
    phone: `5${String(RUN_ID).slice(-9)}`,
    email: base.email.replace('@', `.${RUN_ID}@`),
  };
}

// ╔══════════════════════════════════════════════════════════════════════╗
// ║  Add Manually                                                        ║
// ╚══════════════════════════════════════════════════════════════════════╝
test.describe('Customers Module — Add Manually', () => {
  let customersPage;
  let addPage;

  test.beforeEach(async ({ page }) => {
    customersPage = new CustomersPage(page);
    addPage       = new AddCustomerPage(page);
    await customersPage.goto();
    await customersPage.dismissOnboardingIfPresent();
  });

  // ── 1. Page loads ──────────────────────────────────────────────────────
  test('customers page loads with table and key action buttons', async () => {
    await expect(customersPage.customersTable).toBeVisible();
    await expect(customersPage.addCustomerButton).toBeVisible();
    await expect(customersPage.inviteCustomerButton).toBeVisible();
  });

  // ── 2. Navigate to form ────────────────────────────────────────────────
  test('"Add customer" navigates to /customers/add', async ({ page }) => {
    await customersPage.openAddCustomerForm();
    await expect(page).toHaveURL(/\/customers\/add/);
    await expect(addPage.pageHeading).toBeVisible();
  });

  // ── 3. Form fields ─────────────────────────────────────────────────────
  test('Add Customer form renders all required fields', async () => {
    await customersPage.openAddCustomerForm();
    await addPage.expectFormFields();
  });

  // ── 4. Full add-manually flow ──────────────────────────────────────────
  test('complete add-manually flow adds customer to the table', async ({ page }) => {
    const c = uniqueCustomer(customers.validCustomer);

    await customersPage.openAddCustomerForm();
    await addPage.fillCustomerDetails(c);
    await addPage.submit();

    // Should redirect back to the customers list
    await expect(page).toHaveURL(/\/customers$/);

    // Verify by the unique email — name fields are not run-unique
    await customersPage.expectCustomerEmailInTable(c.email);
  });

  // ── 5. Cancel ─────────────────────────────────────────────────────────
  test('Cancel on the add form returns to customers list without saving', async ({ page }) => {
    const c = uniqueCustomer(customers.minimalCustomer);

    await customersPage.openAddCustomerForm();
    await addPage.fillCustomerDetails(c);
    await addPage.cancel();

    await expect(page).toHaveURL(/\/customers$/);
    // Confirm we are on the list, not still on the add form
    await expect(addPage.pageHeading).not.toBeVisible();
    await expect(customersPage.addCustomerButton).toBeVisible();
  });
});

// ╔══════════════════════════════════════════════════════════════════════╗
// ║  Mocked API responses                                                ║
// ╚══════════════════════════════════════════════════════════════════════╝
test.describe('Customers Module — Mocked API', () => {
  let addPage;

  // Navigate directly to /customers/add for mock tests — avoids the
  // navigation-click race that can redirect back to the list when a
  // route mock is already registered before the page transition.
  test.beforeEach(async ({ page }) => {
    addPage = new AddCustomerPage(page);
    await addPage.goto();
  });

  test.afterEach(async ({ page }) => {
    await clearCustomerMocks(page);
  });

  // ── 6. Mocked success redirects ────────────────────────────────────────
  test('successful add with mocked API redirects to customers list', async ({ page }) => {
    const c = uniqueCustomer(customers.mockCustomer);

    await mockCustomerCreateSuccess(page, {
      firstName: c.firstName,
      lastName:  c.lastName,
      email:     c.email,
      phone:     c.phone,
    });

    await addPage.fillCustomerDetails(c);

    const [response] = await Promise.all([
      page.waitForResponse(
        (res) => res.url().includes('/se-customer') && res.request().method() === 'POST',
        { timeout: 10_000 }
      ),
      addPage.addCustomerButton.click(),
    ]);

    expect(response.status()).toBe(201);
    await expect(page).toHaveURL(/\/customers/, { timeout: 10_000 });
  });

  // ── 7. Duplicate email keeps user on the form ──────────────────────────
  test('duplicate email (422) keeps user on the add form', async ({ page }) => {
    const c = uniqueCustomer(customers.mockCustomer);

    await mockCustomerCreateDuplicate(page);
    await addPage.fillCustomerDetails(c);

    await Promise.all([
      page.waitForResponse(
        (res) => res.url().includes('/se-customer') && res.request().method() === 'POST',
        { timeout: 10_000 }
      ),
      addPage.addCustomerButton.click(),
    ]);

    // User must remain on the add form — no redirect on error
    await expect(page).toHaveURL(/\/customers\/add/, { timeout: 5_000 });
  });

  // ── 8. Server error keeps user on the form ─────────────────────────────
  test('server error (500) keeps user on the add form', async ({ page }) => {
    const c = uniqueCustomer(customers.mockCustomer);

    await mockCustomerServerError(page);
    await addPage.fillCustomerDetails(c);

    await Promise.all([
      page.waitForResponse(
        (res) => res.url().includes('/se-customer') && res.request().method() === 'POST',
        { timeout: 10_000 }
      ),
      addPage.addCustomerButton.click(),
    ]);

    // User must remain on the add form — no redirect on error
    await expect(page).toHaveURL(/\/customers\/add/, { timeout: 5_000 });
  });
});
