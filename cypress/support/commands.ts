/// <reference types="cypress" />
import type { AuthToken } from '../models/api/booking.model';
import type { Credentials } from '../models/shared/credentials.model';
import { inventoryPage } from '../pages/inventory.page';
import { loginPage } from '../pages/login.page';
import { ApiEndpoints, apiUrl, HttpStatus, jsonHeaders } from '../utils/api';

Cypress.Commands.add('getByTestId', (id: string) => cy.get(`[data-test="${id}"]`));

Cypress.Commands.add('authenticate', (credentials: Credentials) => {
  return cy.request<AuthToken>({
      method: 'POST',
      url: apiUrl(ApiEndpoints.auth),
      headers: jsonHeaders,
      body: credentials,
      log: false, // keeps the password out of the command log
    }).then(({ status, body }) => {
      // Restful-Booker answers bad credentials with 200 + { reason }, so check the body too.
      if (status !== HttpStatus.Ok || !body?.token) {
        throw new Error(`Authentication failed for "${credentials.username}" (${status}): ${JSON.stringify(body)}`);
      }
      Cypress.log({ name: 'authenticate', message: credentials.username });
      return cy.wrap(body.token, { log: false }).as('authToken', { type: 'static' });
    });
});

Cypress.Commands.add('login', (user: Credentials) => {
  const sessionId = `ui-login-${user.username}`;
  cy.session(sessionId,
    () => {
      loginPage.open();
      loginPage.logInWith(user);
      inventoryPage.waitUntilLoaded();
    },
    {
      validate: () => {
        cy.getCookie('session-username').its('value').should('eq', user.username);
      },
    },
  );
  inventoryPage.open();
});
