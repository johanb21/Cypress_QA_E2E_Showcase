import type { UsersFixture } from '../../models/shared/fixtures.model';
import { inventoryPage } from '../../pages/inventory.page';
import { loginPage } from '../../pages/login.page';

describe('SauceDemo: Login Test Suite', () => {
  let users: UsersFixture;

  beforeEach(() => {
    cy.fixture<UsersFixture>('ui/sauceDemoUsers').then((fixture) => (users = fixture));
    loginPage.open();
  });

  it('should successfully login a standard user', () => {
    loginPage.logInWith(users.standard);

    cy.location('pathname').should('eq', '/inventory.html');
    inventoryPage.header.getTitle().should('have.text', 'Products');
    inventoryPage.products.getItems().should('have.length.greaterThan', 0);
  });

  it('should prevent a locked user from logging in (negative test case)', () => {
    loginPage.logInWith(users.lockedOut);

    loginPage.getErrorMessage()
      .should('be.visible')
      .and('have.text', 'Epic sadface: Sorry, this user has been locked out.');
    cy.location('pathname').should('eq', '/');
  });
});
