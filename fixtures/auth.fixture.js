const { test: base, expect } = require('@playwright/test');
const LoginPage = require('../pages/auth/LoginPage');
const users = require('../test-data/users.json');

/**
 * Extends the base Playwright test with:
 *   loginPage  – a LoginPage instance
 *   adminUser  – credentials for the admin account
 *   authedPage – a page already authenticated as admin (uses storageState)
 */
const test = base.extend({
  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await use(loginPage);
  },

  adminUser: async ({}, use) => {
    await use(users.admin);
  },

  authedPage: async ({ browser }, use) => {
    const context = await browser.newContext({
      storageState: '.auth/user.json',
    });
    const page = await context.newPage();
    await use(page);
    await context.close();
  },
});

module.exports = { test, expect };
