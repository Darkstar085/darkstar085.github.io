import { escapeHtml } from "./utils.js";

let allDevices = [];

export function getDevices() {
  return allDevices;
}

export async function loadDevices() {
  const grid = document.querySelector("#device-grid");
  if (!grid) return;
  try {
    const res = await fetch("data/devices.json", { cache: "no-store" });
    if (!res.ok) throw new Error("devices.json unavailable");
    const devices = await res.json();
    if (!Array.isArray(devices) || !devices.length || devices.some(d =>
      !d || typeof d.name !== "string" || typeof d.codename !== "string" ||
      typeof d.status !== "string" || (d.specs != null && typeof d.specs !== "string")
    )) throw new Error("Invalid devices data");

    allDevices = devices;

    grid.innerHTML = devices.map(d => {
      const current = d.status.toLowerCase() === "current";
      return '<article class="bento-card device-card reveal visible' + (current ? ' current' : '') + '">' +
        '<div class="device-info">' +
          '<span class="device-status' + (current ? ' is-current' : '') + '">' + (current ? '● Current Device' : 'Previous Device') + '</span>' +
          '<h3>' + escapeHtml(d.name) + '</h3>' +
          '<p class="device-desc">Codename: <code class="device-codename">' + escapeHtml(d.codename) + '</code></p>' +
          (d.specs ? '<p class="device-roms">' + escapeHtml(d.specs) + '</p>' : '') +
        '</div><div class="device-mockup" data-codename="' + escapeHtml(d.codename) + '" aria-hidden="true">' +
          '<div class="phone-frame"><div class="phone-notch"></div><div class="phone-screen"><span class="phone-tag">' + escapeHtml(d.codename) + '</span></div></div>' +
        '</div></article>';
    }).join("");
  } catch {
    allDevices = [];
    grid.textContent = "Devices list unavailable.";
  }
}
