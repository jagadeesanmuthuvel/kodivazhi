// cypress/support/e2e.js - Modified version
import './commands';

// Load initial data for testing
import familyData from '../../src/data/family.json';

// Preserve initial family data across tests
let initialFamilyData = null;

// Before tests run, store the initial data
before(() => {
  initialFamilyData = familyData;
  
  // Set up localStorage to have our initial data
  cy.window().then(win => {
    win.localStorage.setItem('familyData', JSON.stringify(initialFamilyData));
  });
});

// Reset localStorage before each test
beforeEach(() => {
  cy.window().then(win => {
    win.localStorage.setItem('familyData', JSON.stringify(initialFamilyData));
  });
});

// Prevent Cypress from failing tests when application throws uncaught exceptions
Cypress.on('uncaught:exception', (err, runnable) => {
  return false;
});
