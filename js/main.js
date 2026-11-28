import { initReveal } from '/js/reveal.js';
import { initNav } from '/js/nav.js';
import { initTheme } from '/js/theme.js';
import { initTyping } from '/js/typing.js';
import { initProjects } from '/js/projects.js';
import { initParticles } from '/js/particles.js';

document.querySelector('[data-year]').textContent = String(new Date().getFullYear());

initReveal();
initNav();
initTheme();
initTyping();
initProjects();
initParticles();
