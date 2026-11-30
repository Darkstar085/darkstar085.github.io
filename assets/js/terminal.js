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
    help: () => [
      "Commands: whoami, neofetch, skills, devices, projects, socials, theme, clear"
    ],
    whoami: () => ["Sipun Ku Mahanta (Darkstar085) — Android / AOSP & Linux dev"],
    neofetch: () => [
      "OS: Linux | Focus: Android / AOSP",
      "Workflow: Git · Gerrit · CI",
      "Tools: Kotlin · Python · Bash"
    ],
    skills: () => ["Kotlin, Java, C/C++, Python, Bash, Git, Gerrit, GitHub Actions"],
    devices: () => [
      "Current: Samsung Galaxy S23 Ultra (dm3q)",
      "Previous: Redmi Note 5 Pro (whyred), OnePlus Nord (avicii), Redmi 3S (land)"
    ],
    projects: () => {
      const list = getProjects();
      if (!list.length) return ["No projects loaded yet."];
      return list.slice(0, 6).map(p => `${p.name} (${p.language || "Repo"}) ★${p.stargazers_count || 0}`);
    },
    socials: () => [
      "GitHub: github.com/Darkstar085",
      "X: @Darkstar085 | Instagram: @Darkstar085 | Telegram: @Darkstar085"
    ],
    theme: () => {
      document.querySelector("#theme-toggle")?.click();
      return [`Switched to ${document.body.classList.contains("light-theme") ? "light" : "dark"} theme.`];
    }
  };

  const cmdNames = [...Object.keys(commands), "clear"];

  body.addEventListener("click", () => input.focus());

  input.addEventListener("keydown", e => {
    if (e.key === "Tab") {
      e.preventDefault();
      const val = input.value.trim().toLowerCase();
      if (!val) return;
      const match = cmdNames.find(c => c.startsWith(val));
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
    const cmd = raw.toLowerCase();
    if (cmd === "clear") {
      [...body.children].forEach(el => {
        if (el !== form) el.remove();
      });
      input.value = "";
      return;
    }
    const [base, arg] = cmd.split(/\s+/);
    let outLines;
    if (base === "goto" && arg) {
      const target = document.querySelector(`#${arg}`);
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
        outLines = [`Scrolling to #${arg}...`];
      } else {
        outLines = [`Unknown section: ${arg}`];
      }
    } else if (base === "open" && arg) {
      const urls = {
        github: "https://github.com/Darkstar085",
        x: "https://x.com/Darkstar085",
        instagram: "https://instagram.com/Darkstar085",
        telegram: "https://t.me/Darkstar085"
      };
      if (urls[arg]) {
        window.open(urls[arg], "_blank", "noopener");
        outLines = [`Opening ${arg}...`];
      } else {
        outLines = [`Unknown target: ${arg}`];
      }
    } else {
      outLines = commands[cmd] ? commands[cmd]() : [`Command not found: ${raw}. Try 'help'.`];
    }
    const promptTop = document.createElement("p");
    promptTop.className = "zork-prompt";
    promptTop.innerHTML = '┌─[<span class="cyan-txt">darkstar</span>][<span class="emerald-txt">dev</span>][<span class="amber-txt">±</span>][<span class="cyan-txt">main ✓</span>][~]';
    body.insertBefore(promptTop, form);
    const cmdLine = document.createElement("p");
    cmdLine.innerHTML = `<span class="prompt">└─▪</span> ${escapeHtml(raw)}`;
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
