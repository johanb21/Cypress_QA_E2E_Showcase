/** Primary + secondary header shared by every page behind the login. */
export class HeaderComponent {
  protected readonly title = () => cy.get('[data-test="title"]');
  protected readonly cartLink = () => cy.get('[data-test="shopping-cart-link"]');
  /** Only rendered while the cart has items. */
  protected readonly cartBadge = () => cy.get('[data-test="shopping-cart-badge"]');

  getTitle(): Cypress.Chainable<JQuery<HTMLElement>> {
    return this.title();
  }

  getCartLink(): Cypress.Chainable<JQuery<HTMLElement>> {
    return this.cartLink();
  }

  getCartBadge(): Cypress.Chainable<JQuery<HTMLElement>> {
    return this.cartBadge();
  }

  openCart(): void {
    this.cartLink().click();
  }
}

export const header = new HeaderComponent();
