/// <reference types="cypress" />
import type { Booking, CreatedBooking } from '../models/api/booking.model';
import { ApiEndpoints, apiUrl, jsonHeaders } from '../utils/api';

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

Cypress.Commands.add('getBooking', (id: number) => {
  return cy.request<Booking>({
    method: 'GET',
    url: apiUrl(ApiEndpoints.booking(id)),
    headers: jsonHeaders,
    failOnStatusCode: false,
  });
});
