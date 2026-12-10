import type { AuthToken, Booking } from '../../models/api/booking.model';
import type { Credentials } from '../../models/shared/credentials.model';
import type { ApiCredentialsFixture, BookingFixture } from '../../models/shared/fixtures.model';
import { ApiEndpoints, apiUrl, authCookie, HttpStatus, jsonHeaders } from '../../utils/api';

describe('Restful-Booker API Test Suite', () => {
  let admin: Credentials;
  let booking: Booking;
  let rescheduledBooking: Booking;
  let createdBookingIds: number[];

  beforeEach(() => {
    //Initializing variables and fixtures.
    createdBookingIds = [];
    cy.fixture<ApiCredentialsFixture>('api/bookerApiCredentials').then((fixture) => (admin = fixture.admin));
    cy.fixture<BookingFixture>('api/booking').then((fixture) => {
      booking = fixture.booking;
      rescheduledBooking = {
        ...fixture.booking,
        bookingdates: { ...fixture.booking.bookingdates, checkout: fixture.newCheckout },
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

  it('should create a Booking entry via POST API', () => {
    cy.createBooking(booking).then(({ status, body }) => {
      expect(status, 'status').to.eq(HttpStatus.Ok);
      expect(body.bookingid, 'bookingid').to.be.a('number').and.be.greaterThan(0);
      expect(body.booking, 'booking obj').to.deep.equal(booking);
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

    it('should retrieve the Booking entry previously created via GET API', () => {
      cy.getBooking(bookingId).then(({ status, body }) => {
        expect(status, 'status').to.eq(HttpStatus.Ok);
        expect(body, 'booking obj').to.deep.equal(booking);
      });
    });

    it('should update the Booking\'s checkout date via PUT API', () => {
      cy.restfulBookerAuthenticate(admin).then((token) =>
        cy.request<Booking>({
          method: 'PUT',
          url: apiUrl(ApiEndpoints.booking(bookingId)),
          headers: { ...jsonHeaders, ...authCookie(token) },
          body: rescheduledBooking,
        }),
      ).then(({ status, body }) => {
        //Validating update data.
        expect(status, 'status').to.eq(HttpStatus.Ok);
        expect(body, 'updated booking obj').to.deep.equal(rescheduledBooking);
        expect(body.bookingdates.checkout, 'updated checkout date').to.eq(rescheduledBooking.bookingdates.checkout);
      });

      // Validating that the update is persisted.
      cy.getBooking(bookingId).then(({ body }) => {
        expect(body.bookingdates.checkout, 'updated checkout date').to.eq(rescheduledBooking.bookingdates.checkout);
        expect(body, 'updated booking obj').to.deep.equal(rescheduledBooking);
      });
    });

    it('should return an error code when updating without a valid token (Negative Test Case)', () => {
      cy.request({
        method: 'PUT',
        url: apiUrl(ApiEndpoints.booking(bookingId)),
        headers: jsonHeaders,
        body: rescheduledBooking,
        failOnStatusCode: false,
      }).its('status')
      //Checking for 403
      .should('eq', HttpStatus.Forbidden);

      cy.getBooking(bookingId).then(({ body }) => {
        //Validating that the update was not persisted on error.
        expect(body, 'booking obj').to.deep.equal(booking);
        expect(body.bookingdates.checkout, 'checkout date').to.eq(booking.bookingdates.checkout);
      });
    });

    it('should delete the Booking entry via DELETE API', () => {
      cy.restfulBookerAuthenticate(admin).then((token) =>
        cy.request({
          method: 'DELETE',
          url: apiUrl(ApiEndpoints.booking(bookingId)),
          headers: authCookie(token),
        }),
      ).its('status')
      //Checking for 201
      .should('eq', HttpStatus.Created);

      //Checking for 404, validating deleted data is no longer persisted.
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
