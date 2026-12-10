import { ProductListComponent } from '../components/product-list.component';
import type { Product } from '../models/ui/product.model';
import { StorePage } from './base.page';

class InventoryPage extends StorePage {
  protected readonly path = '/inventory.html';
  protected readonly title = 'Products';
  readonly products = new ProductListComponent();

  /** Each card's button has a product-specific data-test (e.g. add-to-cart-sauce-labs-backpack), hence the prefix match. */
  protected readonly addToCartButton = (productName: string) =>
    this.products.getItemNamed(productName).find('[data-test^="add-to-cart"]');
  protected readonly removeButton = (productName: string) =>
    this.products.getItemNamed(productName).find('[data-test^="remove"]');

  getAddToCartButton(productName: string): Cypress.Chainable<JQuery<HTMLElement>> {
    return this.addToCartButton(productName);
  }

  getRemoveButton(productName: string): Cypress.Chainable<JQuery<HTMLElement>> {
    return this.removeButton(productName);
  }

  availableProducts(): Cypress.Chainable<Product[]> {
    return this.products.readProducts();
  }

  /** Adds a product and waits for its button to flip to "Remove", which confirms the cart was updated. */
  addToCart(productName: string): void {
    this.addToCartButton(productName).click();
    this.removeButton(productName).should('be.visible');
  }

  /**
   * Picks `count` different products at random from the ones listed, adds them to the cart
   * and yields them, so the spec can check the cart and checkout against what was picked.
   */
  addRandomProductsToCart(count: number): Cypress.Chainable<Product[]> {
    return this.availableProducts().then((listed) => {
      const available = Cypress._.uniqBy(listed, 'name');
      if (available.length < count) {
        throw new Error(`Need ${count} distinct products, but only ${available.length} are listed`);
      }
      const selected = Cypress._.sampleSize(available, count);
      cy.log(`Selected products: ${selected.map((product) => product.name).join(', ')}`);
      selected.forEach((product) => {
        this.addToCart(product.name);
        product.quantity += 1;
      });
      return cy.wrap(selected, { log: false });
    });
  }
}

export const inventoryPage = new InventoryPage();
