import type { CustomerInformation } from '../../models/ui/customer.model';
import type { UsersFixture } from '../../models/shared/fixtures.model';
import type { Product } from '../../models/ui/product.model';
import { cartPage } from '../../pages/cart.page';
import { checkoutCompletePage } from '../../pages/checkout-complete.page';
import { checkoutInformationPage } from '../../pages/checkout-information.page';
import { checkoutOverviewPage } from '../../pages/checkout-overview.page';
import { inventoryPage } from '../../pages/inventory.page';

describe('SauceDemo: Checkout Test Suite', () => {
  let customer: CustomerInformation;

  beforeEach(() => {
    //Defining customer and login user.
    cy.fixture<CustomerInformation>('ui/customer').then((fixture) => (customer = fixture));
    cy.fixture<UsersFixture>('ui/sauceDemoUsers').then((users) => cy.sauceDemoLogin(users.standard));
  });

  it('completes the purchase of two distinct products and confirms the order', () => {
    //ADDING PRODUCTS TO CART.
    cy.url().should('eq', inventoryPage.getUrl());
    inventoryPage.header.getTitle().should('be.visible');
    inventoryPage.addRandomProductsToCart(2).as('selectedProducts', { type: 'static' });

    inventoryPage.header.openCart();
    cartPage.waitUntilLoaded();
    cy.url().should('eq', cartPage.getUrl());
    cartPage.header.getTitle().should('be.visible');

    //PROCEEDING TO CHECKOUT.
    cartPage.clickCheckoutButton();
    checkoutInformationPage.waitUntilLoaded();
    cy.url().should('eq', checkoutInformationPage.getUrl());
    checkoutInformationPage.header.getTitle().should('be.visible');

    //FILLING IN CUSTOMER INFO.
    checkoutInformationPage.fillInCustomerInfo(customer);
    checkoutInformationPage.clickContinueButton();
    checkoutOverviewPage.waitUntilLoaded();
    cy.url().should('eq', checkoutOverviewPage.getUrl());
    checkoutOverviewPage.header.getTitle().should('be.visible');

    cy.get<Product[]>('@selectedProducts').then((selectedProducts) => {
      selectedProducts.forEach((product) => {
        //Validating that the correct product is added.
        checkoutOverviewPage.lineItems.getItemNamed(product.name).should('be.visible');
        //Validating that specifically 1 instance of the product was added.
        checkoutOverviewPage.lineItems.getItemQuantity(product.name)
          .should('be.visible')
          .and('have.text', product.quantity.toString());
      });
    });

    //FINALIZING PAYMENT.
    checkoutOverviewPage.finish();
    checkoutCompletePage.waitUntilLoaded();
    cy.url().should('eq', checkoutCompletePage.getUrl());
    checkoutCompletePage.header.getTitle().should('be.visible');

    //VALIDATING COMPLETION AND CART DISPOSAL.
    checkoutCompletePage.getConfirmationHeader().should('have.text', 'Thank you for your order!');
    checkoutCompletePage.header.getCartBadge().should('not.exist');
  });
});
