import type { LineItem, Product } from '../models/ui/product.model';
import { parsePrice } from '../utils/price';

/**
 * List of product cards. SauceDemo renders products with the same `inventory-item`
 * markup on the inventory, cart and checkout overview pages.
 */
export class ProductListComponent {
  /** Selectors used inside a card that has already been found (jQuery `.find`). */
  protected readonly nameSelector = '[data-test="inventory-item-name"]';
  protected readonly priceSelector = '[data-test="inventory-item-price"]';
  /** Only rendered on the cart and checkout overview pages. */
  protected readonly quantitySelector = '[data-test="item-quantity"]';

  protected readonly items = () => cy.get('[data-test="inventory-item"]');

  /** The card whose product name equals `name` exactly, so "Onesie" never matches "Sauce Labs Onesie". */
  protected readonly itemNamed = (name: string) =>
    cy
      .contains(this.nameSelector, new RegExp(`^${Cypress._.escapeRegExp(name)}$`))
      .closest('[data-test="inventory-item"]');

  getItems(): Cypress.Chainable<JQuery<HTMLElement>> {
    return this.items();
  }

  getItemNamed(name: string): Cypress.Chainable<JQuery<HTMLElement>> {
    return this.itemNamed(name);
  }

  readProducts(): Cypress.Chainable<Product[]> {
    return this.items().then(($items) => Cypress._.map($items, (item) => this.toProduct(Cypress.$(item))));
  }

  /** Products with their quantity. Use on the cart and checkout overview pages, where the quantity is shown. */
  readLineItems(): Cypress.Chainable<LineItem[]> {
    return this.items().then(($items) =>
      Cypress._.map($items, (item) => {
        const $item = Cypress.$(item);
        return {
          ...this.toProduct($item),
          quantity: Number($item.find(this.quantitySelector).text()),
        };
      }),
    );
  }

  protected toProduct($item: JQuery<HTMLElement>): Product {
    return {
      name: $item.find(this.nameSelector).text().trim(),
      price: parsePrice($item.find(this.priceSelector).text()),
    };
  }
}
