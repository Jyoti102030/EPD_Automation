/**
 * Mock helpers for the Subscription Templates module.
 *
 * Template creation calls POST /se-create-plan.
 * These helpers intercept that call so tests do not create real templates.
 */

const TEMPLATE_API_PATTERN = '**/se-create-plan';

async function mockTemplateCreateSuccess(page, overrides = {}) {
  const mockResponse = {
    success: true,
    data: {
      id:             overrides.id          ?? 'mock-template-uuid-001',
      planName:       overrides.planName    ?? 'Mock Template',
      planId:         overrides.planId      ?? 'mock-template-sku',
      planDescription: overrides.description ?? 'Mock template description',
      billingType:    'dayFrequency',
      dayFrequency:   30,
      noOfBillingCycles: null,
      products:       [],
    },
    meta:      null,
    timestamp: new Date().toISOString(),
  };

  await page.route(TEMPLATE_API_PATTERN, async (route) => {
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

async function mockTemplateCreateFailure(page, status = 500, message = 'Template creation failed') {
  await page.route(TEMPLATE_API_PATTERN, async (route) => {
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

async function clearTemplateMocks(page) {
  await page.unroute(TEMPLATE_API_PATTERN);
}

module.exports = {
  mockTemplateCreateSuccess,
  mockTemplateCreateFailure,
  clearTemplateMocks,
};
