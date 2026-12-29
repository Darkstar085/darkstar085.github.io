# Darkstar085

Source code for my developer portfolio at [darkstar085.github.io](https://darkstar085.github.io/), built with plain HTML, CSS, and JavaScript. No framework or build step.

## Features

- Responsive bento layout with dark and light themes
- Interactive Linux-style terminal (`neofetch`, `projects`, `devices`, `goto`, `open`, `clear`)
- Command palette (`Ctrl+K` / `Cmd+K`)
- Language filter pills for synced GitHub projects
- Local SVG icon fallback if Lucide CDN is unavailable
- Weekly GitHub Actions sync for featured repositories

## Run locally

```bash
git clone https://github.com/Darkstar085/darkstar085.github.io.git
cd darkstar085.github.io
python -m http.server 5500
```

Open `http://127.0.0.1:5500/` in a browser.

## Maintenance workflows

Both workflows under `.github/workflows/` run on a schedule and support manual `workflow_dispatch` runs.

| Workflow | Schedule (UTC) | Manual options |
| --- | --- | --- |
| Sync featured projects | Every Wednesday, 05:30 UTC (11:00 AM IST) | Run sync immediately |
| Cleanup deployments and Actions runs | Every Sunday, 03:43 UTC | `older_than_days` and `dry_run` |

- Project sync fetches the six most recently updated, non-fork, non-archived repositories, validates the response, and writes `data/featured-projects.json` atomically so a failed or empty response leaves the current file intact.
- Cleanup removes deployments whose latest status is `inactive` and completed Actions runs older than the retention period (along with their logs and artifacts). Active and queued runs stay untouched. Scheduled runs delete matching items; manual runs default to `dry_run: true`.

Run the sync script locally:

```bash
python tools/sync_projects.py
```

Set `GITHUB_TOKEN` if you need authenticated requests or higher API rate limits.

## Project structure

```text
darkstar085.github.io/
├── index.html
├── assets/
│   ├── logo.png
│   ├── css/                 # Stylesheets
│   ├── icons/               # Local SVG icons
│   └── js/                  # Navigation, terminal, projects, and UI modules
├── data/
│   ├── devices.json
│   └── featured-projects.json
├── tools/
│   └── sync_projects.py
└── .github/
    └── workflows/
        ├── cleanup-deployments.yml
        └── sync-projects.yml
```

## License

MIT. See [`LICENSE`](LICENSE).
