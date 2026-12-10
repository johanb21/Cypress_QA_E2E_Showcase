import type { Product } from '../models/ui/product.model';

/**
 * List of product cards. SauceDemo renders products with the same `inventory-item`
 * markup on the inventory, cart and checkout overview pages.
 */
export class ProductListComponent {
  protected readonly nameSelector = '[data-test="inventory-item-name"]';
  protected readonly quantitySelector = '[data-test="item-quantity"]';

  protected readonly items = () => cy.get('[data-test="inventory-item"]');

  // Navigating through DOM starting from a specific name selector context.
  protected readonly itemNamed = (name: string) =>
    cy.contains(this.nameSelector, new RegExp(`^${Cypress._.escapeRegExp(name)}$`)).closest('[data-test="inventory-item"]');

  // Navigating to quantity based on specific name selector context.
  protected readonly itemQuantity = (name: string) => this.itemNamed(name).find(this.quantitySelector);

  getItems(): Cypress.Chainable<JQuery<HTMLElement>> {
    return this.items();
  }

  getItemNamed(name: string): Cypress.Chainable<JQuery<HTMLElement>> {
    return this.itemNamed(name);
  }

  getItemQuantity(name: string): Cypress.Chainable<JQuery<HTMLElement>> {
    return this.itemQuantity(name);
  }

  readProducts(): Cypress.Chainable<Product[]> {
    return this.items().then(($items) => Cypress._.map($items, (item) => this.toProduct(Cypress.$(item))));
  }

  protected toProduct($item: JQuery<HTMLElement>): Product {
    return {
      name: $item.find(this.nameSelector).text().trim(),
      quantity: 0,
    };
  }
}
