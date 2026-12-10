/// <reference types="cypress" />
import type { Booking, CreatedBooking } from '../models/api/booking.model';
import { ApiEndpoints, apiUrl, jsonHeaders } from '../utils/api';

/**
 * POST /booking. Fails on a non-2xx status, since tests only use it to set up data.
 * Stores the new id as the `@bookingId` alias and yields the full response.
 */
Cypress.Commands.add('createBooking', (booking: Booking) => {
  return cy
    .request<CreatedBooking>({
      method: 'POST',
      url: apiUrl(ApiEndpoints.bookings),
      headers: jsonHeaders,
      body: booking,
    })
    .then((response) => {
      cy.wrap(response.body.bookingid, { log: false }).as('bookingId', { type: 'static' });
      return cy.wrap(response, { log: false });
    });
});

/** GET /booking/:id. Never fails on status, so tests can assert 404 after a delete. */
Cypress.Commands.add('getBooking', (id: number) => {
  return cy.request<Booking>({
    method: 'GET',
    url: apiUrl(ApiEndpoints.booking(id)),
    headers: jsonHeaders,
    failOnStatusCode: false,
  });
});
