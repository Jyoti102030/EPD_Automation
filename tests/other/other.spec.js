/**
 * Other modules — automation suite
 *
 * Covers sections not addressed by the dedicated module specs:
 *
 *   Subscription Templates  (/subscription-templates)
 *     1.  Templates list loads with table and "Add Subscription Template" button
 *     2.  "Add Subscription Template" navigates to /subscription-templates/add
 *     3.  Form renders all required fields
 *     4.  "Add Subscription Template" button is disabled on empty form
 *     5.  Complete add-template flow → template appears in list
 *     6.  Cancel returns to templates list without saving
 *     7.  Mocked success (201) — API called with correct response body
 *     8.  Server error (500) keeps user on the add form
 *
 *   Account / Company Info  (/account)
 *     9.  Page loads with "Company Information" heading
 *     10. Contacts, Payment methods sections are visible
 *     11. Edit button and Add method button are visible
 *
 *   User Management  (/user-management)
 *     12. Page loads with table and "Add teammate" button
 *     13. Current owner account appears in the users table
 *
 *   Login & Security  (/security)
 *     14. Page loads with "Login & Security" heading
 *     15. Passkey Management section and "+ Add passkey" button are visible
 */

const { test, expect } = require('../../fixtures');
const SubscriptionTemplatesPage    = require('../../pages/subscription-templates/SubscriptionTemplatesPage');
const AddSubscriptionTemplatePage  = require('../../pages/subscription-templates/AddSubscriptionTemplatePage');
const AccountPage                  = require('../../pages/account/AccountPage');
const UserManagementPage           = require('../../pages/user-management/UserManagementPage');
const LoginSecurityPage            = require('../../pages/security/LoginSecurityPage');
const {
  mockTemplateCreateSuccess,
  mockTemplateCreateFailure,
  clearTemplateMocks,
} = require('../../mocks/subscription-templates.mock');

// ── Unique suffix so parallel runs never collide on template name/SKU ─────
const RUN_ID = Date.now();

// ╔══════════════════════════════════════════════════════════════════════╗
// ║  Subscription Templates                                              ║
// ╚══════════════════════════════════════════════════════════════════════╝
test.describe('Subscription Templates', () => {
  test.setTimeout(60_000);

  let templatesPage;
  let addPage;

  test.beforeEach(async ({ page }) => {
    templatesPage = new SubscriptionTemplatesPage(page);
    addPage       = new AddSubscriptionTemplatePage(page);
    await templatesPage.goto();
    await templatesPage.dismissOnboardingIfPresent();
  });

  // ── 1. List page loads ─────────────────────────────────────────────────
  test('templates list loads with table and Add Subscription Template button', async () => {
    await expect(templatesPage.templatesTable).toBeVisible();
    await expect(templatesPage.addTemplateButton).toBeVisible();
  });

  // ── 2. Navigate to form ────────────────────────────────────────────────
  test('"Add Subscription Template" navigates to /subscription-templates/add', async ({ page }) => {
    await templatesPage.openAddTemplateForm();
    await expect(page).toHaveURL(/\/subscription-templates\/add/);
    await expect(addPage.pageHeading).toBeVisible();
  });

  // ── 3. Form fields ─────────────────────────────────────────────────────
  test('Add Template form renders all required fields', async () => {
    await templatesPage.openAddTemplateForm();
    await addPage.expectFormFields();
  });

  // ── 4. Required field indicators ──────────────────────────────────────
  // The template form uses server-side validation — the submit button stays
  // enabled; required fields are marked with "*" in their labels.
  test('form marks Template Name, SKU, Description and Products as required', async ({ page }) => {
    await templatesPage.openAddTemplateForm();
    for (const label of ['Template Name *', 'SKU *', 'Template Description *', 'Products *']) {
      await expect(page.getByText(label)).toBeVisible();
    }
  });

  // ── 5. Full add-template flow ──────────────────────────────────────────
  test('complete add-template flow adds template to the list', async ({ page }) => {
    const templateName = `PW Template ${RUN_ID}`;

    await templatesPage.openAddTemplateForm();
    await addPage.fillTemplateDetails({
      name:        templateName,
      description: 'Created by Playwright automation',
      productName: 'Auto Test Product',
    });
    await addPage.submit();

    await expect(page).toHaveURL(/\/subscription-templates$/);
    await templatesPage.expectTemplateInTable(templateName);
  });

  // ── 6. Cancel returns to list ──────────────────────────────────────────
  test('Cancel on the add form returns to templates list without saving', async ({ page }) => {
    await templatesPage.openAddTemplateForm();
    await addPage.cancel();

    await expect(page).toHaveURL(/\/subscription-templates$/);
    await expect(addPage.pageHeading).not.toBeVisible();
    await expect(templatesPage.addTemplateButton).toBeVisible();
  });
});

// ── Subscription Templates — Mocked API ───────────────────────────────────
test.describe('Subscription Templates — Mocked API', () => {
  let addPage;

  test.beforeEach(async ({ page }) => {
    addPage = new AddSubscriptionTemplatePage(page);
    await addPage.goto();
  });

  test.afterEach(async ({ page }) => {
    await clearTemplateMocks(page);
  });

  // ── 7. Mocked success ─────────────────────────────────────────────────
  test('mocked success (201) — template API called with correct response body', async ({ page }) => {
    await mockTemplateCreateSuccess(page, {
      planName: 'Mock Template',
      planId:   'mock-template-sku',
    });

    await addPage.fillTemplateDetails({
      name:        'Mock Template Name',
      description: 'Mock description',
      productName: 'Auto Test Product',
    });

    const [response] = await Promise.all([
      page.waitForResponse(
        (res) => res.url().includes('/se-create-plan') && res.request().method() === 'POST',
        { timeout: 15_000 }
      ),
      addPage.addTemplateButton.click(),
    ]);

    expect(response.status()).toBe(201);
    const body = await response.json();
    expect(body.success).toBe(true);
    expect(body.data.id).toBe('mock-template-uuid-001');
  });

  // ── 8. Server error keeps user on form ────────────────────────────────
  test('server error (500) keeps user on the Add Template form', async ({ page }) => {
    await mockTemplateCreateFailure(page, 500);

    await addPage.fillTemplateDetails({
      name:        'Mock Template Name',
      description: 'Mock description',
      productName: 'Auto Test Product',
    });

    await Promise.all([
      page.waitForResponse(
        (res) => res.url().includes('/se-create-plan') && res.request().method() === 'POST',
        { timeout: 15_000 }
      ),
      addPage.addTemplateButton.click(),
    ]);

    await expect(page).toHaveURL(/\/subscription-templates\/add/, { timeout: 5_000 });
  });
});

// ╔══════════════════════════════════════════════════════════════════════╗
// ║  Account / Company Info                                              ║
// ╚══════════════════════════════════════════════════════════════════════╝
test.describe('Account / Company Info', () => {
  let accountPage;

  test.beforeEach(async ({ page }) => {
    accountPage = new AccountPage(page);
    await accountPage.goto();
  });

  // ── 9. Page loads ──────────────────────────────────────────────────────
  test('account page loads with Company Information heading', async () => {
    await expect(accountPage.pageHeading).toBeVisible();
  });

  // ── 10. Key sections visible ───────────────────────────────────────────
  test('Contacts and Payment methods sections are visible', async () => {
    await expect(accountPage.contactsSection).toBeVisible();
    await expect(accountPage.paymentMethodsSection).toBeVisible();
  });

  // ── 11. Action buttons ─────────────────────────────────────────────────
  test('Edit and Add method buttons are present', async () => {
    await expect(accountPage.editButton).toBeVisible();
    await expect(accountPage.addMethodButton).toBeVisible();
  });

  // ── 12. Owner email is displayed ──────────────────────────────────────
  test('owner email is shown in the contacts section', async ({ page }) => {
    await expect(page.getByText('test2000@gmail.com').first()).toBeVisible();
  });
});

// ╔══════════════════════════════════════════════════════════════════════╗
// ║  User Management                                                     ║
// ╚══════════════════════════════════════════════════════════════════════╝
test.describe('User Management', () => {
  let userMgmtPage;

  test.beforeEach(async ({ page }) => {
    userMgmtPage = new UserManagementPage(page);
    await userMgmtPage.goto();
  });

  // ── 13. Page loads ─────────────────────────────────────────────────────
  test('User Management page loads with table and Add teammate button', async () => {
    await expect(userMgmtPage.usersTable).toBeVisible();
    await expect(userMgmtPage.addTeammateButton).toBeVisible();
  });

  // ── 14. Current owner appears in table ────────────────────────────────
  test('logged-in owner account appears in the users table', async () => {
    await userMgmtPage.expectUserInTable('Tester mohanty');
  });

  // ── 15. Table has correct column headers ─────────────────────────────
  test('users table shows Name, Role, Permissions and Last Login columns', async ({ page }) => {
    for (const col of ['Name', 'Role', 'Permissions', 'Last Login']) {
      await expect(
        page.getByRole('columnheader', { name: col, exact: true })
      ).toBeVisible();
    }
  });
});

// ╔══════════════════════════════════════════════════════════════════════╗
// ║  Login & Security                                                    ║
// ╚══════════════════════════════════════════════════════════════════════╝
test.describe('Login & Security', () => {
  let securityPage;

  test.beforeEach(async ({ page }) => {
    securityPage = new LoginSecurityPage(page);
    await securityPage.goto();
  });

  // ── 16. Page loads ─────────────────────────────────────────────────────
  test('Login & Security page loads with correct heading', async () => {
    await expect(securityPage.pageHeading).toBeVisible();
  });

  // ── 17. Passkey section ────────────────────────────────────────────────
  test('Passkey Management section and Add passkey button are visible', async () => {
    await expect(securityPage.passkeyManagementHeading).toBeVisible();
    await expect(securityPage.addPasskeyButton).toBeVisible();
  });
});
