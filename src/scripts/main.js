import { initScenes } from './scenes.js';
import { initSkills } from './skills.js';

initScenes();
initSkills();
const root = document.documentElement;
const toggle = document.querySelector('[data-theme-toggle]');

function applyTheme(theme, animate) {
  if (animate) {
    document.body.classList.add('theme-anim');
    setTimeout(() => document.body.classList.remove('theme-anim'), 700);
  }
  root.dataset.theme = theme;
  toggle?.setAttribute('aria-label', theme === 'dark' ? 'Passer en thème clair' : 'Passer en thème sombre');
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', theme === 'dark' ? '#071630' : '#f8fbff');
}
applyTheme(root.dataset.theme || 'dark', false);
toggle?.addEventListener('click', () => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try {
    localStorage.setItem('theme', next);
  } catch {}
  applyTheme(next, true);
});
window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', (e) => {
  let saved = null;
  try {
    saved = localStorage.getItem('theme');
  } catch {}
  if (!saved) applyTheme(e.matches ? 'light' : 'dark', true);
});

const navToggle = document.querySelector('.nav__toggle');
const navPanel = document.querySelector('#section-links');
if (navToggle && navPanel) {
  const nav = navToggle.closest('nav');
  const mobile = window.matchMedia('(width < 960px)');
  const isOpen = () => navToggle.getAttribute('aria-expanded') === 'true';
  const close = (restoreFocus = false) => {
    if (!isOpen()) return;
    if (restoreFocus) navToggle.focus();
    navToggle.setAttribute('aria-expanded', 'false');
  };
  navToggle.addEventListener('click', () => navToggle.setAttribute('aria-expanded', String(!isOpen())));
  nav.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isOpen()) {
      event.preventDefault();
      close(true);
    }
  });
  nav.addEventListener('focusout', (event) => {
    if (!nav.contains(event.relatedTarget)) close();
  });
  navPanel.addEventListener('click', (event) => {
    if (event.target.closest('a')) close(true);
  });
  document.addEventListener('click', (event) => {
    if (!nav.contains(event.target)) close(navPanel.contains(document.activeElement));
  });
  mobile.addEventListener('change', () => close());
}
const navLinks = [...(navPanel?.querySelectorAll('a[href^="#"]') ?? [])];

const sections = [...document.querySelectorAll('main > section')];
const header = document.querySelector('[data-header]');
let current;
function highlightSection() {
  header.classList.toggle('is-solid', scrollY > 24);
  const active = sections.findLast((section) => section.getBoundingClientRect().top <= innerHeight * 0.42);
  if (active === current) return;
  current = active;
  navLinks.forEach((link) => link.setAttribute('aria-current', String(link.hash === '#' + active?.id)));
}
window.addEventListener('scroll', highlightSection, { passive: true });
highlightSection();

const filters = document.querySelector('.filters');
const steps = [...document.querySelectorAll('[data-step]')];
function filterSteps(kind) {
  filters
    .querySelectorAll('button')
    .forEach((button) => button.setAttribute('aria-pressed', String(kind === button.dataset.kind)));
  steps.forEach((step) => {
    step.hidden = Boolean(kind && step.dataset.step !== kind);
  });
}
filters.hidden = false;
const timeline = document.querySelector('.timeline');
filters.querySelectorAll('button').forEach((button) =>
  button.addEventListener('click', () => {
    filterSteps(button.dataset.kind);
    const target = matchMedia('(max-width:900px)').matches ? filters : timeline;
    if (
      target.getBoundingClientRect().top < header.offsetHeight ||
      timeline.getBoundingClientRect().top > innerHeight / 2
    )
      target.scrollIntoView();
  }),
);

// Entering from Tahiti tells the story from the BTS forward. Paris starts with the master.
function orientTimeline(hash) {
  const oldestFirst = hash === '#tahiti';
  if (!oldestFirst && hash !== '#formation') return;
  filterSteps('');
  const order = oldestFirst ? [...steps].reverse() : steps;
  if (timeline.firstElementChild !== order[0]) timeline.append(...order);
}
document
  .querySelectorAll('.pin')
  .forEach((pin) => pin.addEventListener('click', () => orientTimeline(pin.hash)));
orientTimeline(location.hash);
window.addEventListener('hashchange', () => orientTimeline(location.hash));

// A project detail links back to the corresponding preview.
function restoreProject() {
  const target = document.getElementById(location.hash.slice(1));
  if (target?.classList.contains('project')) {
    target.open = true;
    const focus = matchMedia('(max-width:900px)').matches ? target : target.closest('section');
    focus.scrollIntoView({ behavior: 'instant', block: 'start' });
  }
}
window.addEventListener('pageshow', restoreProject);
window.addEventListener('hashchange', restoreProject);

document.querySelectorAll('.project summary').forEach((summary) => {
  summary.addEventListener('click', () => {
    if (!summary.parentElement.open && matchMedia('(max-width:900px)').matches) {
      requestAnimationFrame(() => summary.parentElement.scrollIntoView({ block: 'start' }));
    }
  });
});

const portrait = document.querySelector('[data-moment="picture-develops"]');
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      portrait.querySelector('img').animate(
        [
          { filter: 'grayscale(1) contrast(.55) brightness(1.32)', transform: 'scale(1.06)' },
          { filter: 'grayscale(.4) contrast(.95)', offset: 0.65 },
          { filter: 'none', transform: 'scale(1)' },
        ],
        { duration: 1400, easing: 'cubic-bezier(.3,.2,.3,1)' },
      );
      observer.disconnect();
    },
    { threshold: 0.2 },
  );
  observer.observe(portrait);
}
