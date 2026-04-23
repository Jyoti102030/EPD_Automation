const { expect } = require('@playwright/test');

class BasePage {
  constructor(page) {
    this.page = page;
  }

  async navigate(path) {
    await this.page.goto(path);
    await this.page.waitForLoadState('domcontentloaded');
  }

  async getTitle() {
    return this.page.title();
  }

  async getCurrentUrl() {
    return this.page.url();
  }

  async waitForUrl(urlOrPattern, timeout = 10_000) {
    await this.page.waitForURL(urlOrPattern, { timeout });
  }

  async isVisible(locator) {
    return locator.isVisible();
  }

  async expectHeading(name, level = 1) {
    await expect(
      this.page.getByRole('heading', { name, level })
    ).toBeVisible();
  }
}

module.exports = BasePage;
