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

  typeFirstName(firstName: string): void {
    this.firstNameInput().clear();
    this.firstNameInput().type(firstName);
  }
  
  typeLastName(lastName: string): void {
    this.lastNameInput().clear();
    this.lastNameInput().type(lastName);
  }

  typePostalCode(postalCode: string): void {
    this.postalCodeInput().clear();
    this.postalCodeInput().type(postalCode);
  }

  fillInCustomerInfo(customer: CustomerInformation): void {
    this.typeFirstName(customer.firstName);
    this.typeLastName(customer.lastName);
    this.typePostalCode(customer.postalCode);
  }


  clickContinueButton(): void {
    this.continueButton().click();
  }
}

export const checkoutInformationPage = new CheckoutInformationPage();
