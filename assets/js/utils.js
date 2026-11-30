const BRAND_ICONS = new Set(["github", "x", "instagram", "telegram"]);

export async function hydrateIcons(scope = document) {
  const brandNodes = [];
  scope.querySelectorAll("[data-icon]").forEach(node => {
    const raw = node.getAttribute("data-icon");
    if (!raw) return;
    if (BRAND_ICONS.has(raw)) brandNodes.push({ node, name: raw });
    else {
      node.setAttribute("data-lucide", raw);
      node.classList.add("local-icon");
    }
  });

  window.lucide?.createIcons({ attrs: { class: "local-icon" } });
  await Promise.all(brandNodes.map(async ({ node, name }) => {
    try {
      const res = await fetch("assets/icons/" + encodeURIComponent(name) + ".svg", { cache: "force-cache" });
      if (!res.ok || !node.isConnected) return;
      const tpl = document.createElement("template");
      tpl.innerHTML = (await res.text()).trim();
      const svg = tpl.content.firstElementChild;
      if (!svg || svg.localName !== "svg" || !node.isConnected) return;
      svg.setAttribute("aria-hidden", "true");
      svg.removeAttribute("width");
      svg.removeAttribute("height");
      svg.classList.add("local-icon");
      node.replaceWith(svg);
    } catch {}
  }));
}

export function escapeHtml(v) {
  return String(v ?? "").replace(/[&<>"']/g, m => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  }[m]));
}
