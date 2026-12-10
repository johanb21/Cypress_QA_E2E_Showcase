export enum HttpStatus {
  Ok = 200,
  Created = 201,
  Forbidden = 403,
  NotFound = 404,
}

export const ApiEndpoints = {
  auth: '/auth',
  bookings: '/booking',
  booking: (id: number): string => `/booking/${id}`,
} as const;

/** Full Restful-Booker URL for an endpoint path. The base URL comes from `expose.apiBaseUrl` in cypress.config.ts. */
export const apiUrl = (path: string): string => `${Cypress.expose('apiBaseUrl')}${path}`;

/** Ask for JSON explicitly; Restful-Booker negotiates the response format from Accept. */
export const jsonHeaders = { Accept: 'application/json' } as const;

/** Restful-Booker reads the auth token from a cookie on PUT/PATCH/DELETE. */
export const authCookie = (token: string): Record<string, string> => ({ Cookie: `token=${token}` });
