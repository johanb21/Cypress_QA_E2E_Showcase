import type { AuthToken, Booking } from '../../models/api/booking.model';
import type { Credentials } from '../../models/shared/credentials.model';
import type { ApiCredentialsFixture, BookingFixture } from '../../models/shared/fixtures.model';
import { ApiEndpoints, apiUrl, authCookie, HttpStatus, jsonHeaders } from '../../utils/api';

describe('Restful-Booker API Test Suite', () => {
  let admin: Credentials;
  let booking: Booking;
  let rescheduled: Booking;
  let createdBookingIds: number[];

  beforeEach(() => {
    //Initializing variables and fixtures.
    createdBookingIds = [];
    cy.fixture<ApiCredentialsFixture>('api/bookerApiCredentials').then((fixture) => (admin = fixture.admin));
    cy.fixture<BookingFixture>('api/booking').then((fixture) => {
      booking = fixture.booking;
      rescheduled = {
        ...fixture.booking,
        bookingdates: { ...fixture.booking.bookingdates, checkout: fixture.rescheduledCheckout },
      };
    });
  });

  it('should successfully authenticate andgenerate an auth token', () => {
    cy.request<AuthToken>({
      method: 'POST',
      url: apiUrl(ApiEndpoints.auth),
      headers: jsonHeaders,
      body: admin,
    }).then(({ status, body }) => {
      //Checking for 200
      expect(status, 'status').to.eq(HttpStatus.Ok);
      expect(body.token, 'token').to.be.a('string').and.not.be.empty;
    });
  });

  it('should create a Booking entry via API', () => {
    cy.createBooking(booking).then(({ status, body }) => {
      expect(status, 'status').to.eq(HttpStatus.Ok);
      expect(body.bookingid, 'bookingid').to.be.a('number').and.be.greaterThan(0);
      expect(body.booking, 'echoed booking').to.deep.equal(booking);
    });
  });

  context('given an existing booking', () => {
    let bookingId: number;

    beforeEach(() => {
      //Initializing a Booking entry for each test to avoid dependency.
      cy.createBooking(booking).then(({ status, body }) => {
        expect(status, 'create status').to.eq(HttpStatus.Ok);
        bookingId = body.bookingid;
        createdBookingIds.push(bookingId);
      });
    });

    it('should retrieve the Booking entry previously created via API', () => {
      cy.getBooking(bookingId).then(({ status, body }) => {
        expect(status, 'status').to.eq(HttpStatus.Ok);
        expect(body, 'booking').to.deep.equal(booking);
      });
    });

    it('should update the Booking\'s checkout date via API', () => {
      cy.restfulBookerAuthenticate(admin).then((token) =>
        cy.request<Booking>({
          method: 'PUT',
          url: apiUrl(ApiEndpoints.booking(bookingId)),
          headers: { ...jsonHeaders, ...authCookie(token) },
          body: rescheduled,
        }),
      ).then(({ status, body }) => {
        expect(status, 'status').to.eq(HttpStatus.Ok);
        expect(body, 'updated booking').to.deep.equal(rescheduled);
      });

      // The PUT response alone does not prove the change was stored: read it back.
      cy.getBooking(bookingId).then(({ body }) => {
        expect(body.bookingdates.checkout, 'stored checkout').to.eq(rescheduled.bookingdates.checkout);
        expect(body, 'all other fields unchanged').to.deep.equal(rescheduled);
      });
    });

    it('should return an error code when updating without a valid token', () => {
      cy.request({
        method: 'PUT',
        url: apiUrl(ApiEndpoints.booking(bookingId)),
        headers: jsonHeaders,
        body: rescheduled,
        failOnStatusCode: false,
      }).its('status')
      //Checking for 403
      .should('eq', HttpStatus.Forbidden);

      cy.getBooking(bookingId).its('body').should('deep.equal', booking);
    });

    it('should delete the Booking entry via API', () => {
      cy.restfulBookerAuthenticate(admin).then((token) =>
        cy.request({
          method: 'DELETE',
          url: apiUrl(ApiEndpoints.booking(bookingId)),
          headers: authCookie(token),
        }),
      ).its('status').should('eq', HttpStatus.Created);

      //Checking for 404
      cy.getBooking(bookingId).its('status').should('eq', HttpStatus.NotFound);
    });

    //Disposal of created test data.
    afterEach(() => {
      //Fail first approach, exiting if created data is already disposed.
      if (createdBookingIds.length === 0) {
        return;
      }
      cy.restfulBookerAuthenticate(admin).then((token) => {
        createdBookingIds.forEach((id) => {
          cy.request({
            method: 'DELETE',
            url: apiUrl(ApiEndpoints.booking(id)),
            headers: authCookie(token),
            failOnStatusCode: false,
          });
        });
      });
    });
  });
});
