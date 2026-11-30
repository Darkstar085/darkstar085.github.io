export async function hydrateIcons(scope = document) {
  const nodes = [...scope.querySelectorAll("[data-icon]")];
  await Promise.all(nodes.map(async node => {
    const name = node.getAttribute("data-icon");
    if (!name) return;
    try {
      const res = await fetch(`assets/icons/${encodeURIComponent(name)}.svg`, { cache: "force-cache" });
      if (!res.ok) throw new Error(name);
      const tpl = document.createElement("template");
      tpl.innerHTML = (await res.text()).trim();
      const svg = tpl.content.firstElementChild;
      if (!svg) throw new Error(name);
      svg.setAttribute("aria-hidden", "true");
      svg.removeAttribute("width");
      svg.removeAttribute("height");
      svg.classList.add("local-icon");
      node.replaceWith(svg);
    } catch {
      node.remove();
    }
  }));
}

export function escapeHtml(v) {
  return String(v ?? "").replace(/[&<>"']/g, m => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  }[m]));
}
