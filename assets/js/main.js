import { hydrateIcons } from "./utils.js";
import { initNav, initTheme } from "./nav.js";
import { loadProjects } from "./projects.js";
import { initTerminal } from "./terminal.js";
import { initContactCopy } from "./contact.js";

initNav();
initTheme();
loadProjects();
initTerminal();
initContactCopy();

document.addEventListener("DOMContentLoaded", () => hydrateIcons());
