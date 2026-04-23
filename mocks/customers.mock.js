/**
 * Mock helpers for the customers module.
 *
 * The customer creation endpoint is intercepted so that
 * error-path tests do not depend on real API behaviour.
 */

const CUSTOMER_API_PATTERN = '**/se-customer';

async function mockCustomerCreateSuccess(page, customerData = {}) {
  const mockCustomer = {
    id: 'mock-customer-id-001',
    firstName: customerData.firstName ?? 'Mock',
    lastName: customerData.lastName ?? 'Customer',
    email: customerData.email ?? 'mock.customer@example.com',
    phone: customerData.phone ?? '+15559876543',
    company: customerData.company ?? null,
    ...customerData,
  };

  await page.route(CUSTOMER_API_PATTERN, async (route) => {
    if (route.request().method() === 'POST') {
      await route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({ success: true, customer: mockCustomer }),
      });
    } else {
      await route.continue();
    }
  });
}

async function mockCustomerCreateDuplicate(page, message = 'A customer with this email already exists') {
  await page.route(CUSTOMER_API_PATTERN, async (route) => {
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

async function mockCustomerServerError(page) {
  await page.route(CUSTOMER_API_PATTERN, async (route) => {
    if (route.request().method() === 'POST') {
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ success: false, error: 'Internal server error' }),
      });
    } else {
      await route.continue();
    }
  });
}

async function clearCustomerMocks(page) {
  await page.unroute(CUSTOMER_API_PATTERN);
}

module.exports = {
  mockCustomerCreateSuccess,
  mockCustomerCreateDuplicate,
  mockCustomerServerError,
  clearCustomerMocks,
};
