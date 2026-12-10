import type { UsersFixture } from '../../models/shared/fixtures.model';
import type { Product } from '../../models/ui/product.model';
import { cartPage } from '../../pages/cart.page';
import { inventoryPage } from '../../pages/inventory.page';

describe('SauceDemo: Cart Test Suite', () => {
  beforeEach(() => {
    cy.fixture<UsersFixture>('ui/sauceDemoUsers').then((users) => cy.sauceDemoLogin(users.standard));
  });

  it('should add 2 distinct products to the cart dynamically', () => {
    cy.url().should('eq', inventoryPage.getUrl());
    inventoryPage.header.getTitle().should('be.visible');
    inventoryPage.addRandomProductsToCart(2).as('selectedProducts', { type: 'static' });
    //Validating Cart preview.
    inventoryPage.header.getCartBadge().should('have.text', '2');

    inventoryPage.header.openCart();
    cartPage.waitUntilLoaded();
    cy.url().should('eq', cartPage.getUrl());
    cartPage.header.getTitle().should('be.visible');

    cy.get<Product[]>('@selectedProducts').then((selectedProducts) => {
      //Validating products added and product info.
      expect(selectedProducts.length, 'distinct products selected').to.eq(2);
      selectedProducts.forEach((product) => {
        cartPage.lineItems.getItemNamed(product.name).should('be.visible');
      });
    });
  });
});
