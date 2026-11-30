export function initPalette() {
  const backdrop = document.querySelector("#cmd-palette");
  const input = document.querySelector("#palette-input");
  const list = document.querySelector("#palette-list");
  if (!backdrop || !input || !list) return;

  const actions = [
    { label: "Go to Home", hint: "#home", run: () => document.querySelector("#home")?.scrollIntoView({ behavior: "smooth" }) },
    { label: "Go to About", hint: "#about", run: () => document.querySelector("#about")?.scrollIntoView({ behavior: "smooth" }) },
    { label: "Go to Work & Toolkit", hint: "#work", run: () => document.querySelector("#work")?.scrollIntoView({ behavior: "smooth" }) },
    { label: "Go to Devices", hint: "#devices", run: () => document.querySelector("#devices")?.scrollIntoView({ behavior: "smooth" }) },
    { label: "Go to Projects", hint: "#projects", run: () => document.querySelector("#projects")?.scrollIntoView({ behavior: "smooth" }) },
    { label: "Go to Contact", hint: "#contact", run: () => document.querySelector("#contact")?.scrollIntoView({ behavior: "smooth" }) },
    { label: "Toggle Dark / Light Theme", hint: "Theme", run: () => document.querySelector("#theme-toggle")?.click() },
    { label: "Open GitHub Profile", hint: "External", run: () => window.open("https://github.com/Darkstar085", "_blank", "noopener") }
  ];

  function render(q = "") {
    const term = q.trim().toLowerCase();
    const filtered = actions.filter(a => a.label.toLowerCase().includes(term) || a.hint.toLowerCase().includes(term));
    list.innerHTML = filtered.map((a, i) => `
      <button type="button" class="palette-item" data-idx="${i}">
        <span>${a.label}</span>
        <kbd>${a.hint}</kbd>
      </button>`).join("") || '<div class="palette-empty">No matching commands</div>';
    list.querySelectorAll(".palette-item").forEach((btn, i) => {
      btn.addEventListener("click", () => {
        filtered[i].run();
        close();
      });
    });
  }

  function open() {
    backdrop.hidden = false;
    input.value = "";
    render();
    input.focus();
  }

  function close() {
    backdrop.hidden = true;
  }

  window.addEventListener("keydown", e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      backdrop.hidden ? open() : close();
    } else if (e.key === "Escape" && !backdrop.hidden) {
      close();
    }
  });

  backdrop.addEventListener("click", e => {
    if (e.target === backdrop) close();
  });

  input.addEventListener("input", () => render(input.value));
}
