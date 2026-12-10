// The package ships no types for its Node plugin entry point.
declare module 'cypress-mochawesome-reporter/plugin' {
  const registerMochawesomeReporter: (on: Cypress.PluginEvents) => void;
  export default registerMochawesomeReporter;
}
