# Setting Up GitHub Pages Deployment

Follow these steps to enable GitHub Pages deployment for your family tree app:

## 1. Repository Settings

1. Go to your GitHub repository
2. Click on "Settings"
3. Scroll down to the "Pages" section
4. Under "Source", select "GitHub Actions" (not Branch)

## 2. Update the homepage URL

In your `package.json` file, update the `homepage` field with your GitHub username:

```json
{
  "homepage": "https://YOUR_USERNAME.github.io/family-tree-app",
  // ...rest of package.json
}
```

Replace `YOUR_USERNAME` with your actual GitHub username.

## 3. Push to Main Branch

The GitHub Actions workflow will automatically deploy the app to GitHub Pages whenever changes are pushed to the main branch:

```bash
git push origin main
```

## 4. Verify Deployment

After pushing to main and allowing the GitHub Actions workflow to run, your app should be available at:

```
https://YOUR_USERNAME.github.io/family-tree-app/
```

## Troubleshooting

If deployment fails:

1. Check the "Actions" tab in your GitHub repository to see error logs
2. Ensure the correct permissions are set for GitHub Actions in repository settings
3. Verify that the `homepage` URL in package.json is correct
