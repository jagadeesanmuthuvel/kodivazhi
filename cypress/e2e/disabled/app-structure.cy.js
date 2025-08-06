// cypress/e2e/app-structure.cy.js
/// <reference types="cypress" />

describe('Family Tree App - Structure Tests', () => {
  beforeEach(() => {
    cy.visit('/');
    // Take a screenshot to see what's rendered
    cy.screenshot('app-homepage');
  });

  it('verifies the page structure', () => {
    // Log the body HTML to the console for debugging
    cy.get('body').then($body => {
      console.log('Page HTML:', $body.html());
    });
    
    // Check main elements
    cy.get('nav.navbar').should('exist');
    cy.get('.navbar-brand').should('contain', 'Family Tree App');
    
    // Check if member cards are rendered
    cy.get('.card').then($cards => {
      cy.log(`Found ${$cards.length} cards on the page`);
    });
  });
});
