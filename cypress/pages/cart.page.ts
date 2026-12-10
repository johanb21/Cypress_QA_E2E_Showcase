import { ProductListComponent } from '../components/product-list.component';
import { StorePage } from './base.page';

class CartPage extends StorePage {
  protected readonly path = '/cart.html';
  protected readonly title = 'Your Cart';
  readonly lineItems = new ProductListComponent();

  protected readonly checkoutButton = () => cy.get('[data-test="checkout"]');

  getCheckoutButton(): Cypress.Chainable<JQuery<HTMLElement>> {
    return this.checkoutButton();
  }

  clickCheckoutButton(): void {
    this.checkoutButton().click();
  }
}

export const cartPage = new CartPage();
