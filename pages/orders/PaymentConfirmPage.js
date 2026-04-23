const { expect } = require('@playwright/test');
const BasePage = require('../BasePage');

class PaymentConfirmPage extends BasePage {
  constructor(page) {
    super(page);

    // ── Page headings ─────────────────────────────────────────────────────
    this.pageHeading         = page.getByRole('heading', { name: 'Payment in Progress', level: 1 });
    this.orderCreatedHeading = page.getByRole('heading', { name: 'Order has been created', level: 2 });

    // ── Action buttons ────────────────────────────────────────────────────
    this.goToOrderDetailsButton = page.getByRole('button', { name: 'Go to Order details' });
    this.goToDashboardButton    = page.getByRole('button', { name: 'Go to Dashboard' });
    this.backToEasyChargeButton = page.getByRole('button', { name: 'Back to Easy Charge' });
    this.cancelOrderButton      = page.getByRole('button', { name: 'Cancel order' });
  }

  // ── URL helpers ────────────────────────────────────────────────────────
  getOrderUniqueId() {
    const url = this.page.url();
    const match = url.match(/[?&]orderUniqueId=([^&]+)/);
    return match ? match[1] : null;
  }

  getOrderStatus() {
    const url = this.page.url();
    const match = url.match(/[?&]orderStatus=([^&]+)/);
    return match ? match[1] : null;
  }

  // ── Assertions ────────────────────────────────────────────────────────
  async expectOrderCreated() {
    await expect(this.pageHeading).toBeVisible();
    await expect(this.orderCreatedHeading).toBeVisible();
  }

  async expectOrderId(orderId) {
    await expect(this.page.getByText(`Order ID - ${orderId}`)).toBeVisible();
  }
}

module.exports = PaymentConfirmPage;
