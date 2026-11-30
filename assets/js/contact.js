export function initContactCopy() {
  document.querySelectorAll(".contact-card").forEach(card => {
    const handle = card.querySelector("small")?.textContent?.trim();
    if (!handle) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "contact-copy-btn";
    btn.textContent = "Copy";
    btn.setAttribute("aria-label", `Copy ${handle}`);
    btn.addEventListener("click", async e => {
      e.preventDefault();
      e.stopPropagation();
      try {
        await navigator.clipboard.writeText(handle);
        btn.textContent = "Copied!";
        btn.classList.add("copied");
        setTimeout(() => {
          btn.textContent = "Copy";
          btn.classList.remove("copied");
        }, 1500);
      } catch {
        btn.textContent = "Failed";
        setTimeout(() => {
          btn.textContent = "Copy";
        }, 1500);
      }
    });
    card.appendChild(btn);
  });
}
