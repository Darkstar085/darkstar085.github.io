#!/usr/bin/env python3
import json
import os
import tempfile
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlparse

OWNER = "Darkstar085"
ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "data" / "featured-projects.json"


def fetch_repos():
    headers = {
        "Accept": "application/vnd.github+json",
        "User-Agent": "Darkstar085-Portfolio-Sync"
    }
    token = os.environ.get("GITHUB_TOKEN")
    if token:
        headers["Authorization"] = f"Bearer {token}"
    request = urllib.request.Request(
        f"https://api.github.com/users/{OWNER}/repos?per_page=100&sort=updated",
        headers=headers
    )
    with urllib.request.urlopen(request, timeout=30) as response:
        return json.load(response)


def build_projects(repos):
    if not isinstance(repos, list):
        raise ValueError("GitHub API response must be a repository list.")

    eligible = []
    for repo in repos:
        if not isinstance(repo, dict):
            raise ValueError("GitHub API returned an invalid repository record.")
        if repo.get("fork") or repo.get("archived"):
            continue
        name = repo.get("name")
        parsed_url = urlparse(repo.get("html_url") or "")
        updated = repo.get("updated_at")
        stars = repo.get("stargazers_count")
        language = repo.get("language")
        if not isinstance(name, str) or not name.strip():
            raise ValueError("Repository is missing a valid name.")
        if parsed_url.scheme != "https" or parsed_url.netloc != "github.com":
            raise ValueError(f"Repository {name} has an invalid GitHub URL.")
        if not isinstance(updated, str):
            raise ValueError(f"Repository {name} is missing updated_at.")
        try:
            updated_at = datetime.fromisoformat(updated.replace("Z", "+00:00"))
            if updated_at.tzinfo is None:
                raise ValueError
        except ValueError as exc:
            raise ValueError(f"Repository {name} has an invalid updated_at value.") from exc
        if not isinstance(stars, int) or isinstance(stars, bool) or stars < 0:
            raise ValueError(f"Repository {name} has an invalid star count.")
        if language is not None and not isinstance(language, str):
            raise ValueError(f"Repository {name} has an invalid language.")
        eligible.append((updated_at, repo))

    if not eligible:
        raise ValueError("GitHub returned no eligible repositories; keeping the existing project list.")

    eligible.sort(key=lambda item: item[0], reverse=True)
    return [{
        "name": repo["name"],
        "html_url": repo["html_url"],
        "description": repo.get("description") or "Open-source project by Darkstar085.",
        "language": repo.get("language") or "",
        "stargazers_count": repo["stargazers_count"],
        "updated_label": updated_at.astimezone(timezone.utc).strftime("%d %b %Y")
    } for updated_at, repo in eligible[:6]]


def write_projects(projects):
    OUT.parent.mkdir(parents=True, exist_ok=True)
    temp_path = None
    try:
        with tempfile.NamedTemporaryFile(
            "w", encoding="utf-8", dir=OUT.parent, delete=False
        ) as temp_file:
            temp_path = Path(temp_file.name)
            json.dump(projects, temp_file, indent=2)
            temp_file.write("\n")
        os.replace(temp_path, OUT)
    finally:
        if temp_path and temp_path.exists():
            temp_path.unlink()


def main():
    try:
        write_projects(build_projects(fetch_repos()))
    except (urllib.error.URLError, TimeoutError, json.JSONDecodeError, ValueError) as exc:
        raise SystemExit(f"Project sync failed: {exc}") from exc


if __name__ == "__main__":
    main()
