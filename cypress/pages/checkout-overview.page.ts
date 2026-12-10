import { ProductListComponent } from '../components/product-list.component';
import type { PriceSummary } from '../models/ui/product.model';
import { parsePrice } from '../utils/price';
import { StorePage } from './base.page';

class CheckoutOverviewPage extends StorePage {
  protected readonly path = '/checkout-step-two.html';
  protected readonly title = 'Checkout: Overview';
  readonly lineItems = new ProductListComponent();

  /** Selectors used inside the summary container once it has been found (jQuery `.find`). */
  protected readonly itemTotalSelector = '[data-test="subtotal-label"]';
  protected readonly taxSelector = '[data-test="tax-label"]';
  protected readonly totalSelector = '[data-test="total-label"]';

  protected readonly summaryContainer = () => cy.get('[data-test="checkout-summary-container"]');
  protected readonly finishButton = () => cy.get('[data-test="finish"]');

  getSummaryContainer(): Cypress.Chainable<JQuery<HTMLElement>> {
    return this.summaryContainer();
  }

  getFinishButton(): Cypress.Chainable<JQuery<HTMLElement>> {
    return this.finishButton();
  }

  priceSummary(): Cypress.Chainable<PriceSummary> {
    return this.summaryContainer().then(($summary) => ({
      itemTotal: parsePrice($summary.find(this.itemTotalSelector).text()),
      tax: parsePrice($summary.find(this.taxSelector).text()),
      total: parsePrice($summary.find(this.totalSelector).text()),
    }));
  }

  finish(): void {
    this.finishButton().click();
  }
}

export const checkoutOverviewPage = new CheckoutOverviewPage();
