/**
 * Mock helpers for the orders module.
 *
 * The "Add order" feature calls /se-easy-charge to process the charge.
 * These helpers intercept that call so tests do not depend on the
 * real payment gateway or create real charges in the database.
 */

const ORDER_API_PATTERN = '**/se-easy-charge';

async function mockOrderCreateSuccess(page, overrides = {}) {
  const mockResponse = {
    success: true,
    data: {
      order: {
        id:       overrides.id       ?? 'mock-order-uuid-001',
        orderId:  overrides.orderId  ?? 'MOCKORD01',
        status:   overrides.status   ?? 'PAID',
        amount:   overrides.amount   ?? 1,
        currency: 'USD',
        type:     'PRODUCT',
        customerId:       'mock-customer-id',
        creditCardInfoId: 'mock-card-id',
        shippingAddressSnapshot: null,
        shippingOptionSnapshot:  null,
        subscriptionTemplateId:  null,
        subscriptionCycleId:     null,
      },
      transaction: {
        id:     'mock-transaction-id',
        status: 'SUCCESS',
        type:   'SALE',
      },
      productData:    null,
      shippingOption: null,
    },
    meta:      null,
    timestamp: new Date().toISOString(),
  };

  await page.route(ORDER_API_PATTERN, async (route) => {
    if (route.request().method() === 'POST') {
      await route.fulfill({
        status:      201,
        contentType: 'application/json',
        body:        JSON.stringify(mockResponse),
      });
    } else {
      await route.continue();
    }
  });
}

async function mockOrderCreateFailure(page, status = 500, message = 'Payment processing failed') {
  await page.route(ORDER_API_PATTERN, async (route) => {
    if (route.request().method() === 'POST') {
      await route.fulfill({
        status,
        contentType: 'application/json',
        body:        JSON.stringify({ success: false, error: message }),
      });
    } else {
      await route.continue();
    }
  });
}

async function clearOrderMocks(page) {
  await page.unroute(ORDER_API_PATTERN);
}

module.exports = {
  mockOrderCreateSuccess,
  mockOrderCreateFailure,
  clearOrderMocks,
};
