// ***********************************************
// This example commands.js shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************

// Import Testing Library commands
import '@testing-library/cypress/add-commands';

// Custom command for clearing localStorage and reloading
Cypress.Commands.add('resetLocalStorage', () => {
  localStorage.clear();
  cy.reload();
});

// Custom command to verify a family member's details
Cypress.Commands.add('verifyMemberDetails', (id, expectedDetails) => {
  cy.visit(`/member/${id}`);
  cy.contains(expectedDetails.name).should('be.visible');
  cy.contains(new Date(expectedDetails.birthDate).toLocaleDateString()).should('be.visible');
  if (expectedDetails.deathDate) {
    cy.contains(new Date(expectedDetails.deathDate).toLocaleDateString()).should('be.visible');
  } else {
    cy.contains('Present').should('be.visible');
  }
});
