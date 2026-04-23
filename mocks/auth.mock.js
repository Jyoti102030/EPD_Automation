/**
 * Intercepts auth API calls to simulate backend responses in tests.
 * Use page.route() via these helpers when you need to test specific
 * server-side states (rate-limit, server error) without hitting the network.
 */

async function mockLoginSuccess(page, overrides = {}) {
  await page.route('**/api/auth/**', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        success: true,
        token: 'mock-jwt-token',
        user: { email: 'test2000@gmail.com', role: 'admin', ...overrides },
      }),
    });
  });
}

async function mockLoginFailure(page, statusCode = 401, message = "E-mail and password don't match") {
  await page.route('**/api/auth/**', async (route) => {
    await route.fulfill({
      status: statusCode,
      contentType: 'application/json',
      body: JSON.stringify({ success: false, message }),
    });
  });
}

async function mockServerError(page) {
  await page.route('**/api/auth/**', async (route) => {
    await route.fulfill({ status: 500, body: 'Internal Server Error' });
  });
}

async function mockNetworkFailure(page) {
  await page.route('**/api/auth/**', async (route) => {
    await route.abort('failed');
  });
}

async function clearAuthMocks(page) {
  await page.unroute('**/api/auth/**');
}

module.exports = {
  mockLoginSuccess,
  mockLoginFailure,
  mockServerError,
  mockNetworkFailure,
  clearAuthMocks,
};
