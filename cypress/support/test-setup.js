// cypress/support/test-setup.js
import familyData from '../../src/data/family.json';

// Function to reset to initial state
export const resetAppState = () => {
  // Clear existing data
  localStorage.removeItem('familyData');
  
  // Set initial data
  localStorage.setItem('familyData', JSON.stringify(familyData));
};
