import type { Booking, CreatedBooking } from '../models/api/booking.model';
import type { Credentials } from '../models/shared/credentials.model';

declare global {
  namespace Cypress {
    interface Chainable {
      getByTestId(id: string): Chainable<JQuery<HTMLElement>>;

      /**
       * Requests a Restful-Booker auth token, stores it as the `@authToken` alias and yields it.
       * Fails if the API does not return a token.
       */
      authenticate(credentials: Credentials): Chainable<string>;

      /**
       * Logs in to SauceDemo through the UI once per user per spec (cy.session),
       * restores that session afterwards, and opens the inventory page.
       */
      login(user: Credentials): Chainable<void>;

      /** POST /booking (see apiHelpers.ts). Stores the id as `@bookingId` and yields the response. */
      createBooking(booking: Booking): Chainable<Response<CreatedBooking>>;

      /** GET /booking/:id (see apiHelpers.ts). Does not fail on non-2xx statuses. */
      getBooking(id: number): Chainable<Response<Booking>>;
    }
  }
}

export {};
