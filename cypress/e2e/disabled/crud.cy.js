/// <reference types="cypress" />

describe('Family Tree App - CRUD Operations', () => {
  beforeEach(() => {
    cy.visit('/');
    // Reset localStorage to ensure we're working with the initial data
    cy.resetLocalStorage();
  });

  it('should add a new family member', () => {
    // Navigate to Add Member page
    cy.contains('Add New Member').click();
    
    // Fill out the form
    cy.get('input[name="name"]').type('Test Member');
    cy.get('input[name="birthDate"]').type('1990-01-01');
    cy.get('input[name="avatarUrl"]').clear().type('https://via.placeholder.com/150');
    
    // Select John Doe as parent (assuming it exists)
    cy.get('select[name="parents"]').select('person-1');
    
    // Submit the form
    cy.contains('Add Member').click();
    
    // Verify the new member appears in the list
    cy.contains('Test Member').should('be.visible');
  });

  it('should edit an existing family member', () => {
    // Click edit on John Doe
    cy.contains('John Doe')
      .parent()
      .parent()
      .find('a')
      .contains('Edit')
      .click();
    
    // Change the name
    cy.get('input[name="name"]').clear().type('John Doe Sr.');
    
    // Submit the form
    cy.contains('Update Member').click();
    
    // Verify the updated name appears in the list
    cy.contains('John Doe Sr.').should('be.visible');
  });

  it('should delete a family member', () => {
    // Get the count of members before deletion
    cy.get('.card').its('length').as('initialCount');
    
    // Click the delete button on a member
    cy.contains('Jack Doe')
      .parent()
      .parent()
      .find('button')
      .contains('Remove')
      .click();
    
    // Verify that there is one fewer member
    cy.get('@initialCount').then(initialCount => {
      cy.get('.card').should('have.length', initialCount - 1);
    });
    
    // Verify that the deleted member is gone
    cy.contains('Jack Doe').should('not.exist');
  });
});
