/// <reference types="cypress" />

describe('Family Tree App - Navigation', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('should load the members list page', () => {
    cy.contains('Family Members').should('be.visible');
    cy.contains('John Doe').should('be.visible');
    cy.contains('Jane Doe').should('be.visible');
  });

  it('should navigate to the tree view', () => {
    cy.contains('Tree View').click();
    cy.contains('Family Tree').should('be.visible');
    cy.get('select').should('be.visible');
  });

  it('should navigate to the add member page', () => {
    cy.contains('Add New Member').click();
    cy.contains('Add Family Member').should('be.visible');
    cy.get('form').should('be.visible');
  });
});

describe('Family Tree App - Member Details', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('should display member details when clicking on a member', () => {
    cy.contains('John Doe')
      .parent()
      .parent()
      .find('a')
      .contains('View Details')
      .click();
    
    cy.contains('John Doe').should('be.visible');
    cy.contains('Birth Date:').should('be.visible');
    cy.contains('Parents').should('be.visible');
    cy.contains('Children').should('be.visible');
  });

  it('should navigate back to the list from member details', () => {
    cy.contains('John Doe')
      .parent()
      .parent()
      .find('a')
      .contains('View Details')
      .click();
    
    cy.contains('Back').click();
    cy.contains('Family Members').should('be.visible');
  });
});
