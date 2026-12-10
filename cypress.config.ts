import { defineConfig } from "cypress";
import registerMochawesomeReporter from "cypress-mochawesome-reporter/plugin";

export default defineConfig({
  /**
   * cypress-multi-reporters runs several Mocha reporters at once:
   *  - spec:                          terminal output
   *  - cypress-mochawesome-reporter:  HTML report     -> cypress/reports/html/index.html
   *  - mocha-junit-reporter:          JUnit XML, published as a GitHub check by the CI workflow
   */
  reporter: 'cypress-multi-reporters',
  reporterOptions: {
    reporterEnabled: 'spec, cypress-mochawesome-reporter, mocha-junit-reporter',
    cypressMochawesomeReporterReporterOptions: {
      reportDir: 'cypress/reports/html',
      reportPageTitle: 'Cypress E2E-API Showcase',
      charts: true,
      embeddedScreenshots: true,
      inlineAssets: true,
      quiet: true,
      consoleReporter: 'none',
    },
    mochaJunitReporterReporterOptions: {
      mochaFile: 'cypress/reports/junit/results-[hash].xml',
      testCaseSwitchClassnameAndName: false,
    },
  },

  e2e: {
    baseUrl: 'https://www.saucedemo.com',
    specPattern: 'cypress/e2e/**/*.cy.ts',
    supportFile: 'cypress/support/e2e.ts',
    fixturesFolder: 'cypress/fixtures',

    // Read in specs with Cypress.expose('apiBaseUrl'); override with --expose apiBaseUrl=<url>
    expose: {
      apiBaseUrl: 'https://restful-booker.herokuapp.com',
    },

    viewportWidth: 1280,
    viewportHeight: 800,

    defaultCommandTimeout: 8000,
    testIsolation: true,
    retries: { runMode: 2, openMode: 0 },

    video: false,
    screenshotOnRunFailure: true,
    setupNodeEvents(on, config) {
      registerMochawesomeReporter(on);
      return config;
    },
  },
});
