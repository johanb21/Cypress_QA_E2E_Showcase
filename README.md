# Cypress E2E-API Showcase

End-to-end UI and API test automation built with **Cypress 16** and **TypeScript**, using the **Page Object Model**.

| Suite | Application under test | What is covered |
|---|---|---|
| API | [Restful-Booker](https://restful-booker.herokuapp.com) | Auth token, then the booking lifecycle: create → read → update (with and without a token) → delete → confirm 404 |
| UI | [SauceDemo](https://www.saucedemo.com) | Login (standard and locked-out user), adding two distinct products to the cart, full checkout up to "Thank you for your order!" |

---

## Prerequisites

| Tool | Version | Notes |
|---|---|---|
| [Node.js](https://nodejs.org) | 26.x | The version the CI pipeline uses |
| npm | 12.x (bundled with Node 26) | Reads the `allowScripts` field in `package.json` (see below) |
| Git | any recent version | To clone the repository |
| Google Chrome | optional | Electron, bundled with Cypress, is used by default |

Linux machines also need the [system libraries Cypress depends on](https://docs.cypress.io/app/get-started/install-cypress#Linux-Prerequisites). macOS and Windows need nothing extra.

TypeScript, Cypress and the reporters are installed locally from `package.json`. Nothing needs to be installed globally.

---

## Installation

**1. Install Node.js 26** (includes npm). With [nvm](https://github.com/nvm-sh/nvm):

```bash
nvm install 26
nvm use 26
node -v   # v26.x
npm -v    # 12.x
```

Or download the installer from [nodejs.org](https://nodejs.org).

**2. Clone the repository and install the dependencies**

```bash
git clone https://github.com/johanb21/Cypress_QA_E2E_Showcase.git
cd Cypress_QA_E2E_Showcase
npm ci
```

`npm ci` installs the exact versions recorded in `package-lock.json`:

| Package | Purpose |
|---|---|
| `cypress` | Test runner. Its install script downloads the Cypress binary |
| `typescript`, `@types/node` | TypeScript compiler and Node type definitions |
| `cypress-multi-reporters` | Runs several reporters in the same run |
| `cypress-mochawesome-reporter` | HTML report |
| `mocha-junit-reporter` | JUnit XML results, published to GitHub by the CI pipeline |

> npm 12 blocks install scripts by default. `package.json` approves Cypress's script with `"allowScripts": { "cypress@16.5.1": true }`, so the binary is downloaded during `npm ci`. After upgrading Cypress, approve the new version again with `npm install-scripts approve cypress`.

**3. Verify the installation**

```bash
npx cypress verify     # Cypress binary is installed and runnable
npm run typecheck      # TypeScript compiles without errors
```

---

## Execution

All commands are run from the project root.

### Headless (terminal only)

| Command | Runs |
|---|---|
| `npm run cy:run` | All specs (API + UI) |
| `npm run test:api` | API specs only (`cypress/e2e/api`) |
| `npm run test:ui` | UI specs only (`cypress/e2e/ui`) |

### Headed (a browser window is shown while the tests run)

| Command | Runs |
|---|---|
| `npm run cy:run:headed` | All specs |
| `npm run test:api:headed` | API specs only |
| `npm run test:ui:headed` | UI specs only |
| `npm run cy:open` | Opens the interactive Cypress App to pick and re-run specs |

### Type check

```bash
npm run typecheck
```

Runs `tsc --noEmit` over the specs, page objects, support files and config. The CI pipeline runs it before the tests.

### Running a single spec

```bash
npx cypress run --spec cypress/e2e/ui/SauceDemoCheckoutSuite.cy.ts
```

### Test reports

Every `cypress run` produces:

| Report | Location |
|---|---|
| Terminal summary | console (`spec` reporter) |
| HTML report with failure screenshots | `cypress/reports/html/index.html` |
| JUnit XML | `cypress/reports/junit/*.xml` |

`cypress/reports/` is git-ignored.

### Continuous integration

`.github/workflows/cypress.yml` ("Cypress E2E-API Showcase") runs on every push and pull request to `main` or `master`. Its `test` job:

1. installs the dependencies;
2. runs the type check;
3. runs all specs headless in Chrome;
4. uploads the HTML report as an artifact;
5. publishes the JUnit results as a GitHub check.

---

## Framework architecture

### Folder structure

The framework is mainly based on the Page Object Model automation design pattern.

```
├── .github/workflows/cypress.yml   CI pipeline
├── cypress.config.ts               Base URLs, timeouts, retries, reporters
├── tsconfig.json
├── types/                          Type declarations for untyped packages
└── cypress/
    ├── e2e/
    │   ├── api/                    API specs (Restful-Booker)
    │   └── ui/                     UI specs (SauceDemo)
    ├── pages/                      Page Objects, each one responsible for one screen of the web application
    ├── components/                 UI components that are shared by several Page Objects
    ├── models/                     Typescript interfaces
    │   ├── api/                    Restful-Booker types
    │   ├── ui/                     SauceDemo types
    │   └── shared/                 User Credentials and Fixture types
    ├── fixtures/
    │   ├── api/                    Test data for: Booking objects and API credentials
    │   └── ui/                     Test data for: SauceDemo Users and checkout Customer
    ├── support/
    │   ├── commands.ts             Auth and login custom commands for Restful-Booker and SauceDemo
    │   ├── apiHelpers.ts           Reusable Restful-Booker API requests
    │   ├── index.d.ts              Type declarations for the custom commands
    │   └── e2e.ts                  Loaded before every spec
    └── utils/
        └── api.ts                  Restful-Booker API context setup
```

### How the layers work together

```
spec (e2e/ui)  ──uses──>  page object  ──has──>  component
      │                        │
     Reads                         
      └──── fixtures / models ─┴──── custom commands (support/)
```

#### Page Objects (`cypress/pages`)

- **`BasePage`** basic Abstract Class that stores the basic functionality for the other Page Objects:
  - `path`: the page's URL path;
  - `open()`: visits the page;
  - `getUrl()`: returns `baseUrl + path`;
  - `waitUntilLoaded()`: waits until the URL matches and the page's own landmark element is visible. Every page transition goes through it, so tests never use fixed waits.
- **`StorePage`** extends `BasePage` for pages behind the login. It adds the shared header component and checks the page title.

Each page object follows the same structure:

- **Locators** are `protected readonly` arrow functions with the selector written inline with test data attributes to locate web elements, for example:
  ```ts
  protected readonly checkoutButton = () => cy.get('[data-test="checkout"]');
  ```
- **Getters** named `get<ElementName>()` expose each locator to the specs, leaving them closed for modification outside the class. For example `getCheckoutButton()`.
- **Interactions** are user interaction methods such as `logInWith()`, `addToCart()` and `clickCheckoutButton()`. They use the locators from its Page Object.
- **Instances:** each page module exports a single ready-to-use instance, such as `cartPage` or `inventoryPage`.

**Locator strategy:** every locator prioritizes the usage of `data-test` attributes. Cypress's locator navigation (like find(), closest(), etc) may be used, always starting for a unique `data-test` context within the DOM.

#### Components (`cypress/components`)

These are re-usable components across SauceDemo's web application that are implemented by serveral Page Objects.

- **`HeaderComponent`:** Present across all of SauceDemo Page Objects. Contains: page title, cart link and cart badge.
- **`ProductListComponent`:** Listed Products in the cart. Appears on: inventory, cart and checkout overview screens.. It can: find product's name, quantity, and read listed products.

#### Specs (`cypress/e2e`)

- **Scope:** each test case (`it`) is atomic, meaning that it covers only one test scenario/workflow.
- **Assertions:** specs call Page Object interactions for the testing logic and are directly responsible for the test assertions.

#### Custom commands (`cypress/support`)

| Command | Purpose |
|---|---|
| `cy.restfulBookerAuthenticate(credentials)` | Gets a Restful-Booker token, saves it as `@authToken` and yields it |
| `cy.createBooking(booking)` | POST `/booking`. Saves the new id as `@bookingId` and yields the response |
| `cy.getBooking(id)` | GET `/booking/:id`. Doesn't fail on error statuses, so tests can assert a 404 |
| `cy.sauceDemoLogin(user)` | Logs in through the UI once per user per spec using `cy.session`, then opens the inventory page |

#### Test data (`cypress/fixtures` + `cypress/models`)

- **Fixtures:** all input data (users, credentials, booking objects, customer details, etc) is stored as JSON and loaded with `cy.fixture`.
- **Types:** each fixture has a corresponding Typescript interface inside `models/`, so type safety and data structuring can be reinforced across the framework.

#### Configuration (`cypress.config.ts`)

| Setting | Value |
|---|---|
| `baseUrl` | SauceDemo |
| `expose.apiBaseUrl` | Restful-Booker. Read with `Cypress.expose('apiBaseUrl')`; override with `--expose apiBaseUrl=<url>` |
| `testIsolation` | on |
| `retries` | 2 in `cypress run`, 0 in `cypress open` |
| Reporters | `spec`, HTML (mochawesome) and JUnit, run together through `cypress-multi-reporters` |

### Design decisions and notes:

Page Object Model was the main design pattern chosen for this framework:
- Each Page Object is responsible for a single web screen
- Page Objects are responsible for storing strong, reliable locators, as well as the available user interaction function that can be executed with such locators.
- Components that appear on multiple screens are stored under /cypress/components/ and used by several Page Objects.
- Specs (Tests) are directly responsible for the test logic (by using the Page Objects, helpers, and fixtures) and for the corresponding assertions that ensure a proper coverage of the test scenario.
- Each test case (it()) is atomic, containing a single test scenario each.
- Cypress Commands are added as re-usable logic is needed across the framework.

After an architectural assessment, I decided Screenplay pattern was ultimately not a fit for this automated solution, based on the requirements of the presented challenge. Being that the current Page Objects hold a small quantity of locators and logic and there is no plan for scalability, and that there are not large sets of roles and user permissions. Hence, POM is a suitable design pattern that still ensures scalability, maintainability, and is easy to read for other engineers without over-engineering/unnecessary abstraction in the code.
In case Screenplay pattern should be implemented, a cypress/screenplay folder should be created along with the subfolders: abilities, core, tasks, questions.

API authentication and token retrieval were moved into helper Cypress command to avoid dependency between tests (like relying on the Authentication test case to be successful in order to have the token for further tests like the Update test case), while checking if the session is still active to avoid re-running authentication.

To increase maintainability, createBooking() and getBooking() were added as helper commands (on a separate apiHelpers.ts file for structure) since the both requests were constantly reused across tests.
Following the same principle, an util/api.ts file was created to setup the API context implemented across tests.

Test data created dinamically during test execution is disposed at the end of the tests.

Typescript interfaces, const, and enums were implemented to reinforce data structures and type safety.

Typecheck was added for CI in the .yml config as an extra layer of validation in the configuration, since Cypress does not run typecheck by default.

To avoid test dependency, logic like authentication, token and Booking entry creation were managed separately for each test case.

On most of the folders, there are /api and /ui subfolders available for easier readability of the framework.

Multiple comments are added across the code for easier understanding of the implemented logic.

Mochawesome and JUNIT reporters were integrated into the framework. Mochawesome generate an HTML reporter and JUNIT generates a XML reporter easily readable on Github Actions (done with 'cypress-multi-reporters').

**Important to notice**: Sauce Demo web app does not execute API requests on its workflows, so for true end-to-end coverage the ideal scenario would include intercepting the expected requests before triggering the UI actions, then waiting for that intercepted request and validate accordingly.

---

## Manual QA Bug Report (problem_user)

> Completed from manual exploratory testing of SauceDemo with `problem_user`.

### Bug #1

| Field | Value |
|---|---|
| **Title** | Product images are not rendered on the Inventory (main Products) page |
| **Description** | When `problem_user` logs into the application, the expected product images are not rendered on the landing page. |
| **Preconditions** | User: `problem_user` |
| **Steps to Reproduce** | 1. Log in to the application with `problem_user`.<br>2. Wait to be redirected to the landing page.<br>3. Check whether the product images are rendered correctly. |
| **Expected Result** | Each product shows its correct product image. |
| **Actual Result** | All products show a placeholder image instead of their product images. |
| **Severity** | **Medium**: the user cannot identify the product they want by its image. |
| **Evidence** | [bug-1-product-images-not-rendered.png](evidences/bug-1-product-images-not-rendered.png) |

![Bug #1: placeholder images on the Products page](evidences/bug-1-product-images-not-rendered.png)

### Bug #2

| Field | Value |
|---|---|
| **Title** | Products on the Inventory (main Products) page open the wrong Product page |
| **Description** | When `problem_user` clicks a product on the landing page, they are redirected to the wrong Product page. |
| **Preconditions** | User: `problem_user` |
| **Steps to Reproduce** | 1. Log in to the application with `problem_user`.<br>2. Click a product on the landing page.<br>3. Wait to be redirected to the Product page.<br>4. Check whether it is the Product page of the product that was clicked. |
| **Expected Result** | The user is redirected to the Product page of the product they clicked. |
| **Actual Result** | The user is redirected to a different product's page (e.g. clicking *Sauce Labs Bike Light* opens *Sauce Labs Bolt T-Shirt*). |
| **Severity** | **High**: the functionality is disrupted; the user cannot open the product they want, though they can still add products to the cart. |
| **Evidence** | [bug-2-incorrect-product-page-redirect.png](evidences/bug-2-incorrect-product-page-redirect.png) |

![Bug #2: clicking a product opens the wrong Product page](evidences/bug-2-incorrect-product-page-redirect.png)

### Bug #3

| Field | Value |
|---|---|
| **Title** | Last Name input on the Checkout: Your Information screen cannot be filled |
| **Description** | When `problem_user` fills in the checkout form, characters typed in the Last Name input clear the First Name input and are typed there instead. |
| **Preconditions** | User: `problem_user` |
| **Steps to Reproduce** | 1. Log in to the application with `problem_user`.<br>2. Add a product to the cart from the landing page.<br>3. Click the cart icon in the upper-right corner.<br>4. On the Cart screen, click **Checkout**.<br>5. Type a value in the Last Name input. |
| **Expected Result** | The user can fill in the checkout form and continue to the next step of checkout. |
| **Actual Result** | Nothing can be typed in the Last Name input: each character clears the First Name input and is typed there instead. |
| **Severity** | **Critical**: the user is completely blocked from completing the order and payment workflow. |
| **Evidence** | [bug-3-lastname-input-fills-firstname.png](evidences/bug-3-lastname-input-fills-firstname.png) |

![Bug #3: Last Name input writes into First Name](evidences/bug-3-lastname-input-fills-firstname.png)

### Bug #4

| Field | Value |
|---|---|
| **Title** | Footer is misaligned on wide viewports |
| **Description** | When `problem_user` uses a viewport wider than 3000px, the footer is misaligned. |
| **Preconditions** | User: `problem_user` |
| **Steps to Reproduce** | 1. Log in to the application with `problem_user`.<br>2. Change the viewport width to more than 3000px.<br>3. Check the footer's position. |
| **Expected Result** | The footer stays at the bottom of the page on every viewport. |
| **Actual Result** | The footer is misaligned on viewports wider than 3000px. |
| **Severity** | **Low**: visual defect only; no functionality is disrupted. |
| **Evidence** | [bug-4-footer-misaligned-wide-viewport.png](evidences/bug-4-footer-misaligned-wide-viewport.png) |

![Bug #4: footer misaligned at a 3500px-wide viewport](evidences/bug-4-footer-misaligned-wide-viewport.png)


