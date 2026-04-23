const BASE_URL = 'https://staging.epd.com';

const URLS = {
  auth: `${BASE_URL}/auth`,
  dashboard: `${BASE_URL}/dashboard`,
};

const TIMEOUTS = {
  short: 5_000,
  medium: 15_000,
  long: 30_000,
};

const AUTH_STATE_PATH = '.auth/user.json';

module.exports = { BASE_URL, URLS, TIMEOUTS, AUTH_STATE_PATH };
