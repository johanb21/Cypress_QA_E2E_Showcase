import type { UsersFixture } from '../../models/shared/fixtures.model';
import type { Product } from '../../models/ui/product.model';
import { cartPage } from '../../pages/cart.page';
import { inventoryPage } from '../../pages/inventory.page';
import { asLineItems } from '../../utils/price';

describe('SauceDemo: Cart Test Suite', () => {
  beforeEach(() => {
    cy.fixture<UsersFixture>('ui/sauceDemoUsers').then((users) => cy.login(users.standard));
  });

  it('should add 2 distinct products to the cart dynamically', () => {
    inventoryPage.addRandomProductsToCart(2).as('selectedProducts', { type: 'static' });
    inventoryPage.header.getCartBadge().should('have.text', '2');

    inventoryPage.header.openCart();
    cartPage.waitUntilLoaded();

    cy.get<Product[]>('@selectedProducts').then((selectedProducts) => {
      expect(selectedProducts.length, 'distinct products selected').to.eq(2);
      selectedProducts.forEach((product) => {
        cartPage.lineItems.getItemNamed(product.name).should('be.visible');
      });
    });
  });
});
