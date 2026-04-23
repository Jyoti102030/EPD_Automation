/**
 * Mock helpers for the subscriptions module.
 *
 * Subscription creation calls POST /subscriptions-new.
 * These helpers intercept that call so tests do not create real
 * subscriptions or depend on payment gateway availability.
 */

const SUBSCRIPTION_API_PATTERN = '**/subscriptions-new';

async function mockSubscriptionCreateSuccess(page, overrides = {}) {
  const mockResponse = {
    success: true,
    data: {
      id:                     overrides.id                     ?? 'mock-sub-uuid-001',
      status:                 overrides.status                 ?? 'active',
      customerId:             'mock-customer-id',
      subscriptionTemplateId: 'mock-template-id',
      creditCardInfoId:       'mock-card-id',
      startDate:              overrides.startDate              ?? new Date().toISOString().split('T')[0],
      intervalUnit:           overrides.intervalUnit           ?? 'day',
      intervalValue:          overrides.intervalValue          ?? 7,
      cycles:                 overrides.cycles                 ?? 12,
      completedCycles:        0,
    },
    meta:      null,
    timestamp: new Date().toISOString(),
  };

  await page.route(SUBSCRIPTION_API_PATTERN, async (route) => {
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

async function mockSubscriptionCreateFailure(page, status = 500, message = 'Subscription creation failed') {
  await page.route(SUBSCRIPTION_API_PATTERN, async (route) => {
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

async function clearSubscriptionMocks(page) {
  await page.unroute(SUBSCRIPTION_API_PATTERN);
}

module.exports = {
  mockSubscriptionCreateSuccess,
  mockSubscriptionCreateFailure,
  clearSubscriptionMocks,
};
