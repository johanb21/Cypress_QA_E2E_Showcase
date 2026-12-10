import { ProductListComponent } from '../components/product-list.component';
import { StorePage } from './base.page';

class CheckoutOverviewPage extends StorePage {
  protected readonly path = '/checkout-step-two.html';
  protected readonly title = 'Checkout: Overview';
  readonly lineItems = new ProductListComponent();

  protected readonly summaryContainer = () => cy.get('[data-test="checkout-summary-container"]');
  protected readonly finishButton = () => cy.get('[data-test="finish"]');

  getSummaryContainer(): Cypress.Chainable<JQuery<HTMLElement>> {
    return this.summaryContainer();
  }

  getFinishButton(): Cypress.Chainable<JQuery<HTMLElement>> {
    return this.finishButton();
  }

  finish(): void {
    this.finishButton().click();
  }
}

export const checkoutOverviewPage = new CheckoutOverviewPage();
