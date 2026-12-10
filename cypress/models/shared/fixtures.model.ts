import type { Booking } from '../api/booking.model';
import type { Credentials } from './credentials.model';

/** Shape of fixtures/api/bookerApiCredentials.json */
export interface ApiCredentialsFixture {
  admin: Credentials;
}

/** Shape of fixtures/api/booking.json */
export interface BookingFixture {
  booking: Booking;
  rescheduledCheckout: string;
}

/** Shape of fixtures/ui/sauceDemoUsers.json */
export interface UsersFixture {
  standard: Credentials;
  lockedOut: Credentials;
}
