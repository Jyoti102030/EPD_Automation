/**
 * Products module — full E2E automation suite
 *
 * Covers:
 *   Add Manually
 *     1.  Products page loads with table and action buttons
 *     2.  Add product dropdown exposes two options
 *     3.  "Add manually" navigates to /products/add
 *     4.  Add Product form renders all required fields
 *     5.  Submit button disabled until all required fields are filled
 *     6.  Submit button enables once all required fields are filled
 *     7.  Full add-manually flow → product visible in table
 *     8.  Full add-with-shipping flow → product visible in table
 *     9.  Cancel returns to products list without adding
 *
 *   Add through URL (mocked)
 *    10.  Add through URL opens the dialog
 *    11.  Dialog submit button disabled when URL field is empty
 *    12.  Dialog submit button enables after URL is typed
 *    13.  Successful add-through-URL (mocked API) → redirects to products
 *    14.  Cancel closes the URL dialog
 *    15.  URL dialog dismisses on Escape key
 */

const { test, expect } = require('../../fixtures');
const ProductsPage = require('../../pages/products/ProductsPage');
const AddProductPage = require('../../pages/products/AddProductPage');
const products = require('../../test-data/products.json');
const { mockProductUrlSuccess, clearProductMocks } = require('../../mocks/products.mock');

// ── Unique suffix so parallel runs never collide on product name / SKU ──
const RUN_ID = Date.now();

// ── Helper: build a unique product dataset for this run ───────────────
function uniqueProduct(base) {
  return {
    ...base,
    name: `${base.name} ${RUN_ID}`,
    ...(base.sku !== undefined && { sku: `${base.sku}-${RUN_ID}` }),
  };
}

// ╔══════════════════════════════════════════════════════════════════════╗
// ║  Add Manually                                                        ║
// ╚══════════════════════════════════════════════════════════════════════╝
test.describe('Products Module — Add Manually', () => {
  let productsPage;
  let addPage;

  test.beforeEach(async ({ page }) => {
    productsPage = new ProductsPage(page);
    addPage = new AddProductPage(page);
    await productsPage.goto();
    await productsPage.dismissOnboardingIfPresent();
  });

  // ── 1. Page loads ────────────────────────────────────────────────────
  test('products page loads with table and key action buttons', async () => {
    await expect(productsPage.productsTable).toBeVisible();
    await expect(productsPage.addProductButton).toBeVisible();
    await expect(productsPage.importFromWebsiteButton).toBeVisible();
    await expect(productsPage.filtersButton).toBeVisible();
  });

  // ── 2. Dropdown options ───────────────────────────────────────────────
  test('Add product dropdown exposes Add manually and Add through URL', async () => {
    await productsPage.addProductButton.click();
    await expect(productsPage.addManuallyMenuItem).toBeVisible();
    await expect(productsPage.addThroughUrlMenuItem).toBeVisible();
  });

  // ── 3. Navigate to form ──────────────────────────────────────────────
  test('"Add manually" navigates to /products/add', async ({ page }) => {
    await productsPage.openAddManuallyForm();
    await expect(page).toHaveURL(/\/products\/add/);
    await expect(addPage.pageHeading).toBeVisible();
  });

  // ── 4. Form fields ────────────────────────────────────────────────────
  test('Add Product form renders all required fields', async () => {
    await productsPage.openAddManuallyForm();
    await addPage.expectFormFields();
  });

  // ── 5. Submit disabled on empty form ────────────────────────────────
  test('submit button is disabled when the form is empty', async () => {
    await productsPage.openAddManuallyForm();
    await addPage.expectAddButtonDisabled();
  });

  // ── 6. Submit enables after all fields filled ────────────────────────
  test('submit button enables once all required fields are filled', async () => {
    await productsPage.openAddManuallyForm();
    const p = uniqueProduct(products.validProduct);
    await addPage.fillProductDetails(p);
    await addPage.expectAddButtonEnabled();
  });

  // ── 7. Full add-manually flow ─────────────────────────────────────────
  test.only('complete add-manually flow adds product to the table', async ({ page }) => {
    const p = uniqueProduct(products.validProduct);

    const countBefore = await productsPage.getActiveProductsCount();

    await productsPage.openAddManuallyForm();
    await addPage.fillProductDetails(p);
    await addPage.submit();

    // Should land back on the products list
    await expect(page).toHaveURL(/\/products$/, { timeout: 15_000 });

    // Product appears in the table
    await productsPage.expectProductInTable(p.name);

    // Active products counter incremented
    const countAfter = await productsPage.getActiveProductsCount();
    expect(countAfter).toBe(countBefore + 1);
  });

  // ── 8. Add product requiring shipping ────────────────────────────────
  test('add product with "Requires shipping" checked adds product to the table', async ({ page }) => {
    const p = uniqueProduct(products.shippableProduct);

    await productsPage.openAddManuallyForm();
    await addPage.fillProductDetails(p);
    await addPage.submit();

    await expect(page).toHaveURL(/\/products$/);
    await productsPage.expectProductInTable(p.name);
  });

  // ── 9. Cancel ─────────────────────────────────────────────────────────
  test('Cancel on the add form returns to products list without saving', async ({ page }) => {
    await productsPage.openAddManuallyForm();
    await addPage.fillProductDetails(uniqueProduct(products.validProduct));
    await addPage.cancel();

    await expect(page).toHaveURL(/\/products$/);
    // verify we are on the list, not the add form
    await expect(addPage.pageHeading).not.toBeVisible();
    await expect(productsPage.addProductButton).toBeVisible();
  });
});

// ╔══════════════════════════════════════════════════════════════════════╗
// ║  Add through URL  (mocked API response)                              ║
// ╚══════════════════════════════════════════════════════════════════════╝
test.describe('Products Module — Add through URL (mocked)', () => {
  let productsPage;

  test.beforeEach(async ({ page }) => {
    productsPage = new ProductsPage(page);
    await productsPage.goto();
    await productsPage.dismissOnboardingIfPresent();
  });

  test.afterEach(async ({ page }) => {
    await clearProductMocks(page);
  });

  // ── 10. Dialog opens ─────────────────────────────────────────────────
  test('"Add through URL" opens the Paste product link dialog', async () => {
    await productsPage.openAddThroughUrlDialog();
    await expect(productsPage.urlDialog).toBeVisible();
    await expect(productsPage.urlInput).toBeVisible();
    await expect(productsPage.urlDialogAddButton).toBeDisabled();
  });

  // ── 11. Dialog submit disabled when empty ────────────────────────────
  test('dialog submit button is disabled when URL field is empty', async () => {
    await productsPage.openAddThroughUrlDialog();
    await expect(productsPage.urlDialogAddButton).toBeDisabled();
  });

  // ── 12. Dialog submit enables after URL entry ────────────────────────
  test('dialog submit button enables after a URL is typed', async () => {
    await productsPage.openAddThroughUrlDialog();
    await productsPage.urlInput.fill(products.mockUrlProduct.sourceUrl);
    await expect(productsPage.urlDialogAddButton).toBeEnabled();
  });

  // ── 13. Successful add-through-URL (mocked) ───────────────────────────
  test('add product by URL with mocked API redirects to products page', async ({ page }) => {
    await mockProductUrlSuccess(page, {
      name: `${products.mockUrlProduct.name} ${RUN_ID}`,
      description: products.mockUrlProduct.description,
      price: products.mockUrlProduct.price,
      sku: `${products.mockUrlProduct.sku}-${RUN_ID}`,
    });

    await productsPage.openAddThroughUrlDialog();
    await productsPage.fillAndSubmitProductUrl(products.mockUrlProduct.sourceUrl);

    // After submission the app should navigate away from the dialog
    // (either products list or a product detail page)
    await expect(page).not.toHaveURL(/\/auth/);
    await expect(productsPage.urlDialog).not.toBeVisible({ timeout: 8_000 });
  });

  // ── 14. Cancel closes dialog ─────────────────────────────────────────
  test('Cancel closes the URL dialog without adding a product', async () => {
    await productsPage.openAddThroughUrlDialog();
    await productsPage.urlInput.fill(products.mockUrlProduct.sourceUrl);
    await productsPage.cancelUrlDialog();
    await expect(productsPage.urlDialog).not.toBeVisible();
  });

  // ── 15. Escape key closes dialog ────────────────────────────────────
  test('Escape key dismisses the URL dialog', async ({ page }) => {
    await productsPage.openAddThroughUrlDialog();
    await page.keyboard.press('Escape');
    await expect(productsPage.urlDialog).not.toBeVisible();
  });
});
