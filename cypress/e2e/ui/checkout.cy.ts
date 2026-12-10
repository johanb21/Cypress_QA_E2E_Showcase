import type { CustomerInformation } from '../../models/ui/customer.model';
import type { UsersFixture } from '../../models/shared/fixtures.model';
import type { Product } from '../../models/ui/product.model';
import { cartPage } from '../../pages/cart.page';
import { checkoutCompletePage } from '../../pages/checkout-complete.page';
import { checkoutInformationPage } from '../../pages/checkout-information.page';
import { checkoutOverviewPage } from '../../pages/checkout-overview.page';
import { inventoryPage } from '../../pages/inventory.page';
import { asLineItems, sumPrices } from '../../utils/price';

describe('SauceDemo: Checkout Test Suite', () => {
  let customer: CustomerInformation;

  beforeEach(() => {
    cy.fixture<CustomerInformation>('ui/customer').then((fixture) => (customer = fixture));
    cy.fixture<UsersFixture>('ui/sauceDemoUsers').then((users) => cy.login(users.standard));
  });

  it('completes the purchase of two distinct products and confirms the order', () => {
    inventoryPage.addRandomProductsToCart(2).as('selectedProducts', { type: 'static' });

    inventoryPage.header.openCart();
    cartPage.waitUntilLoaded();

    cartPage.checkout();
    checkoutInformationPage.waitUntilLoaded();

    checkoutInformationPage.fillIn(customer);
    checkoutInformationPage.continue();
    checkoutOverviewPage.waitUntilLoaded();

    cy.get<Product[]>('@selectedProducts').then((selectedProducts) => {
      // checkoutOverviewPage.lineItems.readLineItems().should('have.deep.members', asLineItems(selectedProducts));
      // checkoutOverviewPage.priceSummary().should(({ itemTotal, tax, total }) => {
      //   expect(itemTotal, 'item total = sum of selected prices').to.be.closeTo(sumPrices(selectedProducts), 0.001);
      //   expect(total, 'total = item total + tax').to.be.closeTo(itemTotal + tax, 0.001);
      // });
      selectedProducts.forEach((product) => {
        checkoutOverviewPage.lineItems.getItemNamed(product.name).should('be.visible');
        //checkoutOverviewPage.lineItems.getItemNamed(product.name).find('[data-test="inventory-item-price"]').should('have.text', `$${product.price.toFixed(2)}`);
      });
    });

    checkoutOverviewPage.finish();
    checkoutCompletePage.waitUntilLoaded();

    checkoutCompletePage.getConfirmationHeader().should('have.text', 'Thank you for your order!');
    checkoutCompletePage.header.getCartBadge().should('not.exist');
  });
});
