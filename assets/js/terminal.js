import { escapeHtml } from "./utils.js";
import { getProjects } from "./projects.js";

export function initTerminal() {
  const form = document.querySelector("#terminal-form");
  const input = document.querySelector("#terminal-input");
  const body = document.querySelector("#terminal-body");
  if (!form || !input || !body) return;

  const history = [];
  let histIdx = -1;

  const commands = {
    help: () => ["Available: whoami, skills, projects, theme, clear"],
    whoami: () => ["Sipun Ku Mahanta (Darkstar085) — Android / AOSP & Linux dev"],
    skills: () => ["C/C++, Kotlin, Java, Python, Bash, Git, Gerrit, GitHub Actions"],
    projects: () => {
      const list = getProjects();
      if (!list.length) return ["No projects loaded yet."];
      return list.slice(0, 4).map(p => `${p.name} (${p.language || "Repo"}) ★${p.stargazers_count || 0}`);
    },
    theme: () => {
      document.querySelector("#theme-toggle")?.click();
      return [`Switched to ${document.body.classList.contains("light-theme") ? "light" : "dark"} theme.`];
    }
  };

  body.addEventListener("click", () => input.focus());

  input.addEventListener("keydown", e => {
    if (e.key === "ArrowUp" && history.length) {
      e.preventDefault();
      histIdx = Math.min(histIdx + 1, history.length - 1);
      input.value = history[history.length - 1 - histIdx];
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      histIdx = Math.max(histIdx - 1, -1);
      input.value = histIdx === -1 ? "" : history[history.length - 1 - histIdx];
    }
  });

  form.addEventListener("submit", e => {
    e.preventDefault();
    const raw = input.value.trim();
    if (!raw) return;
    history.push(raw);
    histIdx = -1;
    const cmd = raw.toLowerCase();
    if (cmd === "clear") {
      [...body.children].forEach(el => {
        if (el !== form) el.remove();
      });
      input.value = "";
      return;
    }
    const cmdLine = document.createElement("p");
    cmdLine.innerHTML = `<span class="prompt">$</span> ${escapeHtml(raw)}`;
    body.insertBefore(cmdLine, form);
    const outLines = commands[cmd] ? commands[cmd]() : [`Command not found: ${raw}. Try 'help'.`];
    outLines.forEach(line => {
      const p = document.createElement("p");
      p.className = "indent";
      p.textContent = line;
      body.insertBefore(p, form);
    });
    input.value = "";
    body.scrollTop = body.scrollHeight;
  });
}
