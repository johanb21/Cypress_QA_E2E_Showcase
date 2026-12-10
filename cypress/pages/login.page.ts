import type { Credentials } from '../models/shared/credentials.model';
import { BasePage } from './base.page';

class LoginPage extends BasePage {
  protected readonly path = '/';

  protected readonly usernameInput = () => cy.get('[data-test="username"]');
  protected readonly passwordInput = () => cy.get('[data-test="password"]');
  protected readonly loginButton = () => cy.get('[data-test="login-button"]');
  protected readonly errorMessage = () => cy.get('[data-test="error"]');

  getUsernameInput(): Cypress.Chainable<JQuery<HTMLElement>> {
    return this.usernameInput();
  }

  getPasswordInput(): Cypress.Chainable<JQuery<HTMLElement>> {
    return this.passwordInput();
  }

  getLoginButton(): Cypress.Chainable<JQuery<HTMLElement>> {
    return this.loginButton();
  }

  getErrorMessage(): Cypress.Chainable<JQuery<HTMLElement>> {
    return this.errorMessage();
  }

  typeUsername(username: string): void {
    this.usernameInput().clear();
    this.usernameInput().type(username);
  }

  typePassword(password: string): void {
    this.passwordInput().clear();
    this.passwordInput().type(password, { log: false });
  }

  clickLoginButton(): void {
    this.loginButton().click();
  }

  logInWith({ username, password }: Credentials): void {
    this.typeUsername(username);
    this.typePassword(password);
    this.clickLoginButton();
  }

  protected landmark(): Cypress.Chainable<JQuery<HTMLElement>> {
    return this.loginButton();
  }
}

export const loginPage = new LoginPage();
