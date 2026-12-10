import { StorePage } from './base.page';

class CheckoutCompletePage extends StorePage {
  protected readonly path = '/checkout-complete.html';
  protected readonly title = 'Checkout: Complete!';

  protected readonly confirmationHeader = () => cy.get('[data-test="complete-header"]');

  getConfirmationHeader(): Cypress.Chainable<JQuery<HTMLElement>> {
    return this.confirmationHeader();
  }
}

export const checkoutCompletePage = new CheckoutCompletePage();
