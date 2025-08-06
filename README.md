# 10-Generation Family Tree Web App

A static, React-based web application for visualizing, adding, updating, and removing members of a 10-generation family tree. Data is stored in a `family.json` file within the repository, allowing changes through GitHub Pull Requests (PRs). The app is freely hosted using GitHub Pages.

---

## ✨ Features

- **Interactive Family Tree:** Visualize up to ten generations with clear relationships.
- **Add/Update/Remove Members:** User-friendly interface for modifying family records.
- **Data Versioning:** All family information stored in `src/data/family.json` and versioned via Git.
- **Collaborative Edits:** Changes are made through Pull Requests for review and safety.
- **Static Hosting:** Free and fast deployment with GitHub Pages.

---

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/family-tree-app.git
cd family-tree-app
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Run the App Locally

```bash
npm start
```

Open http://localhost:3000 to view in your browser.

## 📦 Project Structure

```
/
├── public/
├── src/
│   ├── components/
│   │   ├── FamilyTree.js
│   │   ├── MemberCard.js
│   │   ├── MemberDetail.js
│   │   ├── MemberForm.js
│   │   └── MemberList.js
│   └── data/
│       └── family.json
├── .github/workflows/gh-pages.yml
├── README.md
└── package.json
```

## 🏗️ Customizing the Family Tree

All data is stored in `src/data/family.json`.
Each member should follow this object structure:

```json
{
  "id": "unique-id",
  "name": "Full Name",
  "birthDate": "YYYY-MM-DD",
  "deathDate": "YYYY-MM-DD or null",
  "parents": ["parent-id-1", "parent-id-2"],
  "children": ["child-id-1", "child-id-2"],
  "avatarUrl": "https://link-to-image"
}
```

- **IDs:** Must be unique for each family member.
- **Parents/Children:** Reference member IDs in the same file.

## 📝 How to Contribute

1. Fork this repository.
2. Clone your forked repo and create a new branch:

```bash
git checkout -b your-feature
```

3. Edit the family.json file
   - Add, update, or remove members as needed, or use the web UI to make changes (and then download your updated family.json).

4. Commit and push your changes:

```bash
git add src/data/family.json
git commit -m "Add new member: Jane Doe"
git push origin your-feature
```

5. Open a Pull Request
   - Go to your fork on GitHub and open a PR against the main branch of this repository.
   - Please describe your changes!

6. Review and Merge
   - After review, changes will be merged and automatically deployed.

## 🚢 Deploying to GitHub Pages

The app uses GitHub Actions for automatic deployment!

On merges to main, the workflow in `.github/workflows/gh-pages.yml` builds and publishes the site to GitHub Pages.

To view your published family tree:

```
https://your-username.github.io/family-tree-app/
```

> **Important**: GitHub Pages deployment requires proper permissions setup. See [GITHUB_PAGES_SETUP.md](./docs/GITHUB_PAGES_SETUP.md) for complete instructions.

To deploy manually, you can also run:

```bash
npm run deploy
```

## 🛠️ Tech Stack

- React
- react-d3-tree (for visualization)
- React Bootstrap (UI components)
- GitHub Pages (hosting)

## 🙋 FAQ

**Q: How do I add a new family member?**  
A: Use the "Add Member" function in the UI or manually edit family.json and submit a PR.

**Q: Can I bulk import/export the tree?**  
A: Download or upload your family.json file via the UI. For now, use file replace and pull request.

**Q: Who can approve changes?**  
A: Only repo maintainers can merge PRs.

**Q: Why are Cypress tests disabled?**  
A: Cypress tests are temporarily disabled due to system dependency requirements. See `cypress/TESTS_DISABLED.md` for instructions on re-enabling them.

## 📄 License

MIT License.

Made with ❤️ by the contributors.
   - Please describe your changes!

6. Review and Merge
   - After review, changes will be merged and automatically deployed.
