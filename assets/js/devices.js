import { escapeHtml } from "./utils.js";

export async function loadDevices() {
  const grid = document.querySelector("#device-grid");
  if (!grid) return;
  try {
    const res = await fetch("data/devices.json", { cache: "no-store" });
    if (!res.ok) throw new Error("devices.json unavailable");
    const devices = await res.json();
    if (!Array.isArray(devices) || !devices.length) throw new Error("No devices");
    grid.innerHTML = devices.map(d => {
      const isCurrent = String(d.status).toLowerCase() === "current";
      return `
        <article class="bento-card device-card reveal visible${isCurrent ? " current" : ""}">
          <div class="device-info">
            <span class="device-status${isCurrent ? " is-current" : ""}">${isCurrent ? "● Current Device" : "Previous Device"}</span>
            <h3>${escapeHtml(d.name)}</h3>
            <p class="device-desc">Codename: <code class="device-codename">${escapeHtml(d.codename)}</code></p>
            ${d.specs ? `<p class="device-roms">${escapeHtml(d.specs)}</p>` : ""}
          </div>
          <div class="device-mockup" data-codename="${escapeHtml(d.codename)}" aria-hidden="true">
            <div class="phone-frame">
              <div class="phone-notch"></div>
              <div class="phone-screen">
                <span class="phone-tag">${escapeHtml(d.codename)}</span>
              </div>
            </div>
          </div>
        </article>`;
    }).join("");
  } catch {
    grid.innerHTML = '<div class="project-loading">Devices list unavailable.</div>';
  }
}
