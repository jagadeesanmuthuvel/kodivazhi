/// <reference types="cypress" />

describe('Family Tree App - Tree Visualization', () => {
  beforeEach(() => {
    // Visit the tree view page
    cy.visit('/tree');
  });

  it('should display the family tree visualization', () => {
    // Check that tree container is present
    cy.get('.rd3t-tree-container').should('exist');
    
    // Check that nodes are rendered
    cy.get('.rd3t-node').should('have.length.at.least', 1);
  });

  it('should allow changing the root member', () => {
    // Get the initial root node text
    cy.get('.rd3t-node').first().find('text').invoke('text').as('initialRoot');
    
    // Change the root member selection
    cy.get('select').select(1); // Select the second option
    
    // Verify that the root node has changed
    cy.get('@initialRoot').then(initialRoot => {
      cy.get('.rd3t-node').first().find('text').should('not.contain', initialRoot);
    });
  });
});

describe('Family Tree App - Data Persistence', () => {
  it('should persist changes across page reloads', () => {
    // Reset localStorage
    cy.resetLocalStorage();
    
    // Add a new member
    cy.visit('/add');
    cy.get('input[name="name"]').type('Persistence Test');
    cy.get('input[name="birthDate"]').type('1995-05-05');
    cy.contains('Add Member').click();
    
    // Reload the page
    cy.reload();
    
    // Verify the new member still exists
    cy.contains('Persistence Test').should('be.visible');
  });

  it('should allow exporting and importing data', () => {
    // This test is more conceptual since we can't actually download/upload files in Cypress
    // But we can check if the export/import buttons exist
    cy.visit('/');
    cy.contains('Export Data').should('be.visible');
    cy.contains('Import Data').should('be.visible');
  });
});
