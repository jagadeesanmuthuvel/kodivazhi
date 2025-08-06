# Testing the Family Tree App

This document provides instructions for testing the Family Tree App.

> **Note:** Cypress tests are currently disabled. See `cypress/TESTS_DISABLED.md` for instructions on re-enabling them.

## Automated Testing with Cypress (Currently Disabled)

We've set up Cypress for end-to-end testing, but it requires several system dependencies.

### Required System Dependencies for Cypress

On Ubuntu/Debian, install these dependencies:

```bash
sudo apt-get install libgtk2.0-0 libgtk-3-0 libgbm-dev libnotify-dev libgconf-2-4 libnss3 libxss1 libasound2 libxtst6 xauth xvfb
```

### Running Cypress Tests

Once dependencies are installed, run the tests with:

```bash
npm run e2e         # Run tests in headless mode
npm run e2e:open    # Open Cypress UI
```

## Manual Testing

If you can't install the Cypress dependencies, follow the manual testing script:

1. Start the application:
   ```bash
   npm start
   ```

2. Open the browser at http://localhost:3000

3. Follow the test cases outlined in `scripts/test-family-tree-app.js`

## Test Coverage

Our tests cover:
- Navigation between pages
- CRUD operations (Create, Read, Update, Delete) for family members
- Tree visualization functionality
- Data persistence using localStorage
- Import/export functionality

## Debugging

If tests fail, check these common issues:

1. **Router Issues**: The app uses `process.env.PUBLIC_URL` as the router basename
2. **LocalStorage**: Data persistence depends on localStorage
3. **Component Structure**: Tests expect specific component structure
4. **Initial Data**: Tests assume certain family members exist initially

## CI/CD Testing

The app is configured with GitHub Actions for continuous integration testing.
See `.github/workflows/cypress.yml` for details.
