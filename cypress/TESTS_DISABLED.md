# CYPRESS TESTS TEMPORARILY DISABLED

The Cypress tests have been temporarily disabled in this project.

To re-enable the tests:

1. Restore the original script names in package.json:
   - "cypress:open:disabled" → "cypress:open"
   - "cypress:run:disabled" → "cypress:run"
   - "e2e:disabled" → "e2e"
   - "e2e:open:disabled" → "e2e:open"

2. Move the test files back:
   ```
   mv cypress/e2e/disabled/* cypress/e2e/
   ```

3. Make sure to install the required system dependencies for Cypress:
   ```
   sudo apt-get install libgtk2.0-0 libgtk-3-0 libgbm-dev libnotify-dev libgconf-2-4 libnss3 libxss1 libasound2 libxtst6 xauth xvfb
   ```

See TESTING.md for more information on testing the application.
