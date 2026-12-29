import { hydrateIcons } from "./utils.js";

export function initNav() {
  if (window.matchMedia?.("(hover: hover)").matches && !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
    document.addEventListener("pointermove", e => {
      if (e.pointerType === "touch") return;
      const card = e.target.closest(".bento-card, .project[data-repo], .contact-card");
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--cx", (e.clientX - r.left) + "px");
      card.style.setProperty("--cy", (e.clientY - r.top) + "px");
    }, { passive: true });
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) e.target.classList.add("visible");
    });
  }, { threshold: 0.12 });

  document.querySelectorAll(".reveal").forEach((el, i) => {
    el.style.transitionDelay = ((i % 4) * 70) + "ms";
    observer.observe(el);
  });

  const links = [...document.querySelectorAll(".nav-links a")];
  const sectionTargets = links.map(a => {
    const href = a.getAttribute("href");
    return href === "#home" ? document.querySelector(".hero") : document.querySelector(href);
  }).filter(Boolean);

  function setActive(id) {
    links.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + id));
  }

  setActive("home");
  const spy = new IntersectionObserver(entries => {
    const visible = entries.filter(e => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (visible) setActive(visible.target.id || "home");
  }, { rootMargin: "-25% 0px -60% 0px", threshold: [0, 0.15, 0.35, 0.6] });
  sectionTargets.forEach(s => spy.observe(s));

  window.addEventListener("scroll", () => {
    const doc = document.documentElement;
    if (window.scrollY < 120) setActive("home");
    else if (window.innerHeight + window.scrollY >= doc.scrollHeight - 24) setActive("contact");
  }, { passive: true });

  const menu = document.querySelector(".menu");
  const nav = document.querySelector(".nav-links");
  if (menu && nav) {
    menu.setAttribute("aria-expanded", "false");
    menu.addEventListener("click", () => {
      const expanded = menu.getAttribute("aria-expanded") !== "true";
      menu.setAttribute("aria-expanded", String(expanded));
      menu.setAttribute("aria-label", expanded ? "Close menu" : "Open menu");
      nav.classList.toggle("open", expanded);
    });
    links.forEach(a => a.addEventListener("click", () => {
      nav.classList.remove("open");
      menu.setAttribute("aria-expanded", "false");
      menu.setAttribute("aria-label", "Open menu");
      setActive(a.getAttribute("href").slice(1));
    }));
  }
}

export function initTheme() {
  const button = document.querySelector("#theme-toggle");
  if (!button) return;
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  let saved = null;
  try {
    saved = localStorage.getItem("darkstar-theme");
  } catch {}
  const preferredLight = window.matchMedia?.("(prefers-color-scheme: light)").matches;
  const initial = saved === "light" || saved === "dark" ? saved : (preferredLight ? "light" : "dark");

  function applyTheme(theme, animateIcon = false) {
    const light = theme === "light";
    document.body.classList.toggle("light-theme", light);
    button.setAttribute("aria-label", light ? "Switch to dark theme" : "Switch to light theme");
    button.setAttribute("title", light ? "Switch to dark theme" : "Switch to light theme");
    themeMeta?.setAttribute("content", light ? "#f3f5fb" : "#05080f");
    const iconWrap = button.querySelector(".theme-icon");
    if (iconWrap) {
      const swap = () => {
        iconWrap.innerHTML = '<i data-icon="' + (light ? "moon" : "sun") + '" aria-hidden="true"></i>';
        hydrateIcons(iconWrap);
        iconWrap.classList.remove("swapping");
      };
      if (animateIcon) {
        iconWrap.classList.add("swapping");
        setTimeout(swap, 120);
      } else swap();
    }
    try {
      localStorage.setItem("darkstar-theme", theme);
    } catch {}
  }

  applyTheme(initial);
  button.addEventListener("click", e => {
    const next = document.body.classList.contains("light-theme") ? "dark" : "light";
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || reduced) {
      applyTheme(next, !reduced);
      return;
    }
    const x = e.clientX || window.innerWidth / 2;
    const y = e.clientY || 32;
    const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    const vt = document.startViewTransition(() => applyTheme(next, true));
    vt.ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 420, easing: "cubic-bezier(0.22, 1, 0.36, 1)", pseudoElement: "::view-transition-new(root)" }
      );
    }).catch(() => {});
  });
}
