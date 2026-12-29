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
    { label: "Open GitHub Profile", hint: "External", run: () => window.open("https://github.com/Darkstar085", "_blank", "noopener,noreferrer") }
  ];

  let filtered = actions;
  let activeIndex = 0;
  let previousFocus = null;

  function render(query = "") {
    const term = query.trim().toLowerCase();
    filtered = actions.filter(a => a.label.toLowerCase().includes(term) || a.hint.toLowerCase().includes(term));
    activeIndex = 0;
    list.innerHTML = filtered.map((action, i) =>
      '<button type="button" role="option" aria-selected="' + (i === 0) +
      '" id="palette-option-' + i + '" class="palette-item" data-index="' + i + '">' +
      '<span>' + action.label + '</span><kbd>' + action.hint + '</kbd></button>'
    ).join("") || '<div class="palette-empty">No matching commands</div>';
    if (filtered.length) input.setAttribute("aria-activedescendant", "palette-option-0");
    else input.removeAttribute("aria-activedescendant");
  }

  function close() {
    backdrop.hidden = true;
    input.removeAttribute("aria-activedescendant");
    previousFocus?.focus();
  }

  function selectActive() {
    if (!filtered.length) return;
    filtered[activeIndex].run();
    close();
  }

  function open() {
    previousFocus = document.activeElement;
    backdrop.hidden = false;
    input.value = "";
    render();
    input.focus();
  }

  input.addEventListener("input", () => render(input.value));
  input.addEventListener("keydown", e => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!filtered.length) return;
      e.preventDefault();
      activeIndex = (activeIndex + (e.key === "ArrowDown" ? 1 : -1) + filtered.length) % filtered.length;
      list.querySelectorAll(".palette-item").forEach((item, i) => {
        const selected = i === activeIndex;
        item.setAttribute("aria-selected", String(selected));
        if (selected) item.scrollIntoView({ block: "nearest" });
      });
      input.setAttribute("aria-activedescendant", "palette-option-" + activeIndex);
    } else if (e.key === "Enter") {
      e.preventDefault();
      selectActive();
    } else if (e.key === "Tab") {
      e.preventDefault();
      input.focus();
    }
  });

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
  list.addEventListener("click", e => {
    const button = e.target.closest(".palette-item");
    if (!button) return;
    activeIndex = Number(button.dataset.index);
    selectActive();
  });
}
