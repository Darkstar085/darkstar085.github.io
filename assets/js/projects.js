import { hydrateIcons, escapeHtml } from "./utils.js";

let allProjects = [];

function projectTone(i) {
  return ["purple-icon", "blue-icon", "green-icon", "orange-icon", "cyan-icon"][i % 5];
}

function projectIcon(language) {
  const map = {
    JavaScript: "braces", TypeScript: "braces", Python: "file-code-2",
    Java: "coffee", Kotlin: "code-2", "C++": "code-2", C: "code-2",
    Shell: "terminal", HTML: "file-code", CSS: "palette"
  };
  return map[language] || "folder-git-2";
}

function safeLogoUrl(url) {
  return typeof url === "string" && /^(https:\/\/|\.?\/|assets\/)/.test(url) ? url : "";
}

function renderProjects(filter = "All") {
  const grid = document.querySelector("#project-grid");
  if (!grid) return;
  const list = filter === "All" ? allProjects : allProjects.filter(p => (p.language || "Other") === filter);
  grid.innerHTML = list.slice(0, 6).map((p, i) => {
    const logo = safeLogoUrl(p.logo);
    return '<a class="project reveal visible" data-repo href="' + escapeHtml(p.html_url) + '" target="_blank" rel="noopener noreferrer">' +
      '<div class="project-icon ' + projectTone(i) + '">' +
        (logo ? '<img class="project-logo" src="' + escapeHtml(logo) + '" alt="' + escapeHtml(p.name) + ' logo" loading="lazy">' : '<i data-icon="' + projectIcon(p.language) + '" aria-hidden="true"></i>') +
      '</div><h3>' + escapeHtml(p.name) + '</h3>' +
      '<span class="project-desc">' + escapeHtml(p.description || "Open-source project by Darkstar085.") + '</span>' +
      '<div class="project-meta">' +
        (p.language ? '<span>' + escapeHtml(p.language) + '</span>' : '') +
        '<span class="repo-stars">★ ' + p.stargazers_count + '</span>' +
        '<span>Updated ' + escapeHtml(p.updated_label || "") + '</span>' +
      '</div></a>';
  }).join("");
  hydrateIcons(grid);
}

export function getProjects() {
  return allProjects;
}

export async function loadProjects() {
  const grid = document.querySelector("#project-grid");
  const filtersEl = document.querySelector("#project-filters");
  if (!grid) return;
  try {
    const res = await fetch("data/featured-projects.json", { cache: "no-store" });
    if (!res.ok) throw new Error("projects.json unavailable");
    const projects = await res.json();
    if (!Array.isArray(projects) || !projects.length || projects.length > 6 || projects.some(p =>
      !p || typeof p.name !== "string" || !p.name.trim() ||
      typeof p.html_url !== "string" || !/^https:\/\/github\.com\//.test(p.html_url) ||
      typeof p.description !== "string" || typeof p.language !== "string" ||
      !Number.isSafeInteger(p.stargazers_count) || p.stargazers_count < 0 ||
      typeof p.updated_label !== "string"
    )) throw new Error("Invalid projects data");

    allProjects = projects;
    if (filtersEl) {
      const langs = ["All", ...new Set(projects.map(p => p.language || "Other"))];
      filtersEl.innerHTML = langs.map((lang, idx) =>
        '<button type="button" class="filter-pill' + (idx === 0 ? ' active' : '') + '" aria-pressed="' + (idx === 0) + '" data-filter="' + escapeHtml(lang) + '">' + escapeHtml(lang) + '</button>'
      ).join("");
      filtersEl.addEventListener("click", e => {
        const btn = e.target.closest(".filter-pill");
        if (!btn) return;
        filtersEl.querySelectorAll(".filter-pill").forEach(b => {
          const active = b === btn;
          b.classList.toggle("active", active);
          b.setAttribute("aria-pressed", String(active));
        });
        renderProjects(btn.getAttribute("data-filter") || "All");
      });
    }
    renderProjects("All");
  } catch {
    allProjects = [];
    grid.textContent = "Projects are temporarily unavailable. The weekly GitHub sync will refresh this section automatically.";
  }
}
