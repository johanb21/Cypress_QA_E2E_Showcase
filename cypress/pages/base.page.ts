import { header, HeaderComponent } from '../components/header.component';

export abstract class BasePage {
  protected abstract readonly path: string;

  /** Full URL the page is expected at: baseUrl + path. */
  getUrl(): string {
    return `${Cypress.config('baseUrl')}${this.path}`;
  }

  /**
   * SauceDemo is a single-page app on a static host: deep links such as /inventory.html
   * get HTTP 404, but the app still loads and renders the route. waitUntilLoaded()
   * is what proves the page is really there, so the status code is not checked here.
   */
  open(): void {
    cy.visit(this.path, { failOnStatusCode: false });
    this.waitUntilLoaded();
  }

  /**
   * Synchronisation point for page transitions: the URL has changed AND the page's
   * own landmark is rendered. Cypress retries both until they pass or time out.
   */
  waitUntilLoaded(): void {
    cy.location('pathname').should('eq', this.path);
    this.landmark().should('be.visible');
  }

  protected abstract landmark(): Cypress.Chainable<JQuery<HTMLElement>>;
}

/** A page behind the login: it has the shared header and a page title. */
export abstract class StorePage extends BasePage {
  readonly header: HeaderComponent = header;
  protected abstract readonly title: string;

  protected landmark(): Cypress.Chainable<JQuery<HTMLElement>> {
    return this.header.getTitle().should('have.text', this.title);
  }
}
