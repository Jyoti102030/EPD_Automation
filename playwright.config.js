// @ts-check
const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [['html', { open: 'never' }], ['list']],

  use: {
    baseURL: 'https://staging.epd.com',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'on-first-retry',
  },

  projects: [
    // ── Auth setup: runs once, saves .auth/user.json ──────────────────
    {
      name: 'setup',
      testMatch: '**/auth/login.setup.js',
      use: { ...devices['Desktop Chrome'] },
    },

    // ── Login module: runs the full login spec (no stored state needed) ──
    {
      name: 'login',
      testMatch: '**/auth/login.spec.js',
      use: { ...devices['Desktop Chrome'] },
    },

    // ── Authenticated projects: reuse saved auth state ─────────────────
    // testIgnore (per-project) reliably excludes auth/ on all platforms;
    // the testMatch negation pattern is not used because it fails on
    // Windows absolute paths when combined with glob arrays.
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        storageState: '.auth/user.json',
      },
      testIgnore: '**/auth/**',
      dependencies: ['setup'],
    },

    {
      name: 'firefox',
      use: {
        ...devices['Desktop Firefox'],
        storageState: '.auth/user.json',
      },
      testIgnore: '**/auth/**',
      dependencies: ['setup'],
    },

    // ── Products project (storageState + dependencies pattern) ────────
    {
      name: 'products',
      use: {
        ...devices['Desktop Chrome'],
        storageState: '.auth/user.json',
      },
      testMatch: '**/products/**/*.spec.js',
      dependencies: ['setup'],
    },

    // ── Customers project ─────────────────────────────────────────────
    {
      name: 'customers',
      use: {
        ...devices['Desktop Chrome'],
        storageState: '.auth/user.json',
      },
      testMatch: '**/customers/**/*.spec.js',
      dependencies: ['setup'],
    },

    // ── Orders project ────────────────────────────────────────────────
    {
      name: 'orders',
      use: {
        ...devices['Desktop Chrome'],
        storageState: '.auth/user.json',
      },
      testMatch: '**/orders/**/*.spec.js',
      dependencies: ['setup'],
    },

    // ── Subscriptions project ─────────────────────────────────────────
    {
      name: 'subscriptions',
      use: {
        ...devices['Desktop Chrome'],
        storageState: '.auth/user.json',
      },
      testMatch: '**/subscriptions/**/*.spec.js',
      dependencies: ['setup'],
    },

    // ── Dashboard project ─────────────────────────────────────────────
    {
      name: 'dashboard',
      use: {
        ...devices['Desktop Chrome'],
        storageState: '.auth/user.json',
      },
      testMatch: '**/dashboard/**/*.spec.js',
      dependencies: ['setup'],
    },

    // ── Other / remaining pages ───────────────────────────────────────
    {
      name: 'other',
      use: {
        ...devices['Desktop Chrome'],
        storageState: '.auth/user.json',
      },
      testMatch: '**/other/**/*.spec.js',
      dependencies: ['setup'],
    },
  ],
});
