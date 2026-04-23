/**
 * Mock helpers for the products module.
 *
 * The "Add through URL" feature calls a backend scraping API.
 * These helpers intercept that call so tests do not depend on
 * external URLs or the real scraping service.
 */

const SCRAPE_PATTERN = '**/api/**';

async function mockProductUrlSuccess(page, productData = {}) {
  const mockProduct = {
    id: 'mock-product-id-001',
    name: productData.name ?? 'Mocked URL Product',
    description: productData.description ?? 'Auto-imported mock product',
    price: productData.price ?? '79.99',
    currency: productData.currency ?? 'USD',
    sku: productData.sku ?? 'mock-sku-url-001',
    imageUrl: null,
    ...productData,
  };

  await page.route(SCRAPE_PATTERN, async (route) => {
    const req = route.request();
    if (req.method() === 'POST') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: true, product: mockProduct }),
      });
    } else {
      await route.continue();
    }
  });
}

async function mockProductUrlFailure(page, message = 'Could not scrape product from the provided URL') {
  await page.route(SCRAPE_PATTERN, async (route) => {
    if (route.request().method() === 'POST') {
      await route.fulfill({
        status: 422,
        contentType: 'application/json',
        body: JSON.stringify({ success: false, error: message }),
      });
    } else {
      await route.continue();
    }
  });
}

async function mockNetworkError(page) {
  await page.route(SCRAPE_PATTERN, async (route) => {
    if (route.request().method() === 'POST') {
      await route.abort('failed');
    } else {
      await route.continue();
    }
  });
}

async function clearProductMocks(page) {
  await page.unroute(SCRAPE_PATTERN);
}

module.exports = {
  mockProductUrlSuccess,
  mockProductUrlFailure,
  mockNetworkError,
  clearProductMocks,
};
