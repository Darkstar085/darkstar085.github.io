import { hydrateIcons } from "./utils.js";
import { initNav, initTheme } from "./nav.js";
import { loadProjects } from "./projects.js";
import { loadDevices } from "./devices.js";
import { initTerminal } from "./terminal.js";
import { initContactCopy } from "./contact.js";
import { initPalette } from "./palette.js";

initNav();
initTheme();
loadProjects();
loadDevices();
initTerminal();
initContactCopy();
initPalette();

document.addEventListener("DOMContentLoaded", () => hydrateIcons());
