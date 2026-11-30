# Darkstar085 - Developer Portfolio

Welcome! 👋

This repository contains the source code for my personal developer portfolio website.

The website is built with **HTML, CSS, and JavaScript**, so it is simple, lightweight, and does not need a complicated build process.

## 🌐 What is this?

This is my personal portfolio where you can:

- Learn more about me and my work
- Explore my projects and devices
- See my interests in Android, AOSP, Linux, open source, automation, and web development
- Find links to my GitHub and other profiles
- Switch between light and dark mode
- View the site comfortably on desktop or mobile

## ✨ Main features

- 📱 Responsive layout for phones, tablets, and desktops
- 🌙 Light and dark mode
- 🎨 Smooth animations and visual effects
- ⌨️ Interactive terminal and keyboard command palette
- 🐙 Automatically keeps the six featured projects updated from GitHub

## 🔄 Project and deployment maintenance

Both GitHub Actions workflows support scheduled and manual runs.

| Workflow | Schedule (UTC) | Manual options |
|---|---|---|
| Sync featured projects | Every Wednesday, 05:30 UTC (11:00 AM IST) | Run sync immediately |
| Cleanup deployments and Actions runs | Every Sunday, 03:43 UTC | Retention days and dry-run preview |

The cleanup workflow removes deployments whose latest status is `inactive` and completed Actions runs older than the retention period. Deleting an Actions run also removes its logs and associated artifacts. Active or queued runs are kept. Scheduled runs perform cleanup; manual runs default to a dry-run preview. Turn off **dry_run** when manually running the workflow to delete matching deployments and runs.

The project sync keeps the six most recently updated, non-fork, non-archived repositories. It validates the GitHub response and writes the JSON file atomically so a failed or empty response cannot erase the current list.

### Run the project sync locally

```bash
python tools/sync_projects.py
```

Set `GITHUB_TOKEN` if you need authenticated API access or higher rate limits.

### Run the sync tests

```bash
python -m unittest discover -s tests -v
```

## 📁 Project structure

```text
darkstar085.github.io/
├── index.html
├── assets/
│   ├── css/                 # Stylesheets
│   ├── icons/               # Local SVG icons
│   └── js/                  # Navigation, terminal, projects and UI modules
├── data/
│   ├── devices.json
│   └── featured-projects.json
├── tools/
│   └── sync_projects.py
├── tests/
│   └── test_sync_projects.py
└── .github/
    └── workflows/
        ├── cleanup-deployments.yml
        └── sync-projects.yml
```

## 💻 Running the website locally

No framework or build step is required.

```bash
git clone https://github.com/Darkstar085/darkstar085.github.io.git
cd darkstar085.github.io
python -m http.server 5500
```

Open `http://127.0.0.1:5500/` in your browser.

## 🚀 Publishing

The static website can be hosted directly with GitHub Pages or another static hosting service.

## 🛠️ Technologies

- HTML, CSS and JavaScript
- Python
- GitHub Actions and GitHub API
- GitHub Pages

## 📄 License

This project is released under the **MIT License**. See [`LICENSE`](LICENSE).

---

Made with ❤️ by **Darkstar085**
