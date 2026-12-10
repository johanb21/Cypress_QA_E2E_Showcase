import type { CustomerInformation } from '../models/ui/customer.model';
import { StorePage } from './base.page';

class CheckoutInformationPage extends StorePage {
  protected readonly path = '/checkout-step-one.html';
  protected readonly title = 'Checkout: Your Information';

  protected readonly firstNameInput = () => cy.get('[data-test="firstName"]');
  protected readonly lastNameInput = () => cy.get('[data-test="lastName"]');
  protected readonly postalCodeInput = () => cy.get('[data-test="postalCode"]');
  protected readonly continueButton = () => cy.get('[data-test="continue"]');

  getFirstNameInput(): Cypress.Chainable<JQuery<HTMLElement>> {
    return this.firstNameInput();
  }

  getLastNameInput(): Cypress.Chainable<JQuery<HTMLElement>> {
    return this.lastNameInput();
  }

  getPostalCodeInput(): Cypress.Chainable<JQuery<HTMLElement>> {
    return this.postalCodeInput();
  }

  getContinueButton(): Cypress.Chainable<JQuery<HTMLElement>> {
    return this.continueButton();
  }

  fillIn({ firstName, lastName, postalCode }: CustomerInformation): void {
    this.firstNameInput().type(firstName);
    this.lastNameInput().type(lastName);
    this.postalCodeInput().type(postalCode);
  }

  continue(): void {
    this.continueButton().click();
  }
}

export const checkoutInformationPage = new CheckoutInformationPage();
