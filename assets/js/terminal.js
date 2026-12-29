import { escapeHtml } from "./utils.js";
import { getProjects } from "./projects.js";
import { getDevices } from "./devices.js";

export function initTerminal() {
  const form = document.querySelector("#terminal-form");
  const input = document.querySelector("#terminal-input");
  const body = document.querySelector("#terminal-body");
  if (!form || !input || !body) return;

  const history = [];
  let histIdx = -1;
  const urls = {
    github: "https://github.com/Darkstar085",
    x: "https://x.com/Darkstar085",
    instagram: "https://instagram.com/Darkstar085",
    telegram: "https://t.me/Darkstar085"
  };
  const sections = new Set(["home", "about", "work", "stack", "devices", "projects", "contact"]);
  const commands = {
    help: () => ["Commands: whoami, neofetch, skills, devices, projects, socials, theme, goto <section>, open <social>, clear"],
    whoami: () => ["Sipun Ku Mahanta (Darkstar085) — Android / AOSP & Linux dev"],
    neofetch: () => ["OS: Linux | Focus: Android / AOSP", "Workflow: Git · Gerrit · CI", "Tools: Kotlin · Python · Bash"],
    skills: () => ["Kotlin, Java, C/C++, Python, Bash, Git, Gerrit, GitHub Actions"],
    devices: () => {
      const list = getDevices();
      return list.length ? list.map(d => d.status + ": " + d.name + " (" + d.codename + ")") : ["No devices loaded yet."];
    },
    projects: () => {
      const list = getProjects();
      return list.length ? list.slice(0, 6).map(p => p.name + " (" + (p.language || "Repo") + ") ★" + (p.stargazers_count || 0)) : ["No projects loaded yet."];
    },
    socials: () => ["GitHub: github.com/Darkstar085", "X: @Darkstar085 | Instagram: @Darkstar085 | Telegram: @Darkstar085"],
    theme: () => {
      document.querySelector("#theme-toggle")?.click();
      return ["Switched to " + (document.body.classList.contains("light-theme") ? "light" : "dark") + " theme."];
    }
  };
  const cmdNames = [...Object.keys(commands), "goto", "open", "clear"];

  body.addEventListener("click", () => {
    if (!window.getSelection()?.toString()) input.focus();
  });
  input.addEventListener("keydown", e => {
    if (e.key === "Tab") {
      e.preventDefault();
      const value = input.value.trim().toLowerCase();
      if (!value) return;
      const match = cmdNames.find(name => name.startsWith(value));
      if (match) input.value = match;
    } else if (e.key === "ArrowUp" && history.length) {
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
    const [base, arg] = raw.toLowerCase().split(/\s+/);
    if (base === "clear" && !arg) {
      [...body.children].forEach(el => {
        if (el !== form) el.remove();
      });
      input.value = "";
      return;
    }

    let outLines;
    if (base === "goto" && arg) {
      const target = sections.has(arg) ? document.getElementById(arg) : null;
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
        outLines = ["Scrolling to #" + arg + "..."];
      } else outLines = ["Unknown section: " + arg];
    } else if (base === "open" && arg) {
      if (urls[arg]) {
        window.open(urls[arg], "_blank", "noopener,noreferrer");
        outLines = ["Opening " + arg + "..."];
      } else outLines = ["Unknown target: " + arg];
    } else {
      outLines = commands[base] && !arg ? commands[base]() : ["Command not found: " + raw + ". Try 'help'."];
    }

    const promptTop = document.createElement("p");
    promptTop.className = "zork-prompt";
    promptTop.innerHTML = '┌─[<span class="cyan-txt">darkstar</span>][<span class="emerald-txt">dev</span>][<span class="amber-txt">±</span>][<span class="cyan-txt">main ✓</span>][~]';
    body.insertBefore(promptTop, form);
    const cmdLine = document.createElement("p");
    cmdLine.innerHTML = '<span class="prompt">└─▪</span> ' + escapeHtml(raw);
    body.insertBefore(cmdLine, form);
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
