export function initContactCopy() {
  document.querySelectorAll(".contact-card").forEach(card => {
    if (card.querySelector(".contact-copy-btn")) return;
    const handle = card.querySelector("small")?.textContent?.trim();
    if (!handle) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "contact-copy-btn";
    btn.textContent = "Copy";
    btn.setAttribute("aria-label", "Copy " + handle);
    btn.setAttribute("aria-live", "polite");
    btn.addEventListener("click", async e => {
      e.preventDefault();
      e.stopPropagation();
      try {
        await navigator.clipboard.writeText(handle);
        btn.textContent = "Copied!";
        btn.classList.add("copied");
      } catch {
        btn.textContent = "Copy unavailable";
      }
    });
    card.appendChild(btn);
  });
}
