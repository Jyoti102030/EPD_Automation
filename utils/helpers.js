const { expect } = require('@playwright/test');

async function expectUrl(page, expectedUrl) {
  await expect(page).toHaveURL(expectedUrl, { timeout: 10_000 });
}

async function expectTitle(page, expectedTitle) {
  await expect(page).toHaveTitle(expectedTitle, { timeout: 10_000 });
}

async function dismissPasskeyPromptIfPresent(page) {
  try {
    const maybeLater = page.getByRole('button', { name: 'Maybe later' });
    await maybeLater.waitFor({ state: 'visible', timeout: 4_000 });
    await maybeLater.click();
  } catch {
    // passkey prompt did not appear — continue
  }
}

module.exports = { expectUrl, expectTitle, dismissPasskeyPromptIfPresent };
