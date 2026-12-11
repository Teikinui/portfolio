import Lenis from 'lenis';
import { initLife } from './life.js';
import { initThread } from './thread.js';
import { initProjectHover } from './project-hover.js';
import { initScenes } from './scenes.js';
import { initSkills } from './skills.js';

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;
initLife({ reduced });
initThread({ reduced });
initProjectHover({ reduced });
initScenes();
initSkills();

/* ───────── Thème ───────── */
const toggle = document.querySelector('[data-theme-toggle]');
let film = null;

function applyTheme(theme, animate) {
  if (animate) {
    document.body.classList.add('theme-anim');
    setTimeout(() => document.body.classList.remove('theme-anim'), 700);
  }
  root.dataset.theme = theme;
  toggle?.setAttribute('aria-label', theme === 'dark' ? 'Passer en thème clair' : 'Passer en thème sombre');
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0b0c0e' : '#efeee9');
  film?.setTheme(theme);
}
applyTheme(root.dataset.theme || 'dark', false);
toggle?.addEventListener('click', () => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('theme', next); } catch {}
  applyTheme(next, true);
});
window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', (e) => {
  let saved = null;
  try { saved = localStorage.getItem('theme'); } catch {}
  if (!saved) applyTheme(e.matches ? 'light' : 'dark', true);
});

/* ───────── Défilement ───────── */
const lenis = reduced ? null : new Lenis({ duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 4) });
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
if (lenis) {
  const raf = (time) => { lenis.raf(time); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
}
function scrollToY(y) {
  if (lenis) lenis.scrollTo(y, { duration: 1.6 });
  else window.scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' });
}
document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    const el = id.length > 1 && document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    const y = id === '#top' ? 0 : el.getBoundingClientRect().top + window.scrollY - (id === '#contact' ? 0 : 0);
    scrollToY(y);
    if (el.tabIndex < 0 && !el.matches('a,button,input')) el.setAttribute('tabindex', '-1');
    setTimeout(() => el.focus({ preventScroll: true }), 900);
  });
});

/* ───────── Film ───────── */
const filmEl = document.querySelector('[data-film]');
const scenes = [...(filmEl?.querySelectorAll('.scene[data-scene]') ?? [])]; // uniquement les scènes du film, pas les schémas de projets
const segs = [...document.querySelectorAll('[data-seg]')];
const nextBtn = document.querySelector('[data-next]');
const nextLabel = nextBtn?.querySelector('[data-next-label]');
const nextIdx = nextBtn?.querySelector('[data-next-idx]');
const sceneIdx = document.querySelector('[data-scene-idx]');
const header = document.querySelector('[data-header]');
const N = scenes.length;
let active = -1;
const ARROW_DOWN = '<svg class="dn" viewBox="0 0 14 14" aria-hidden="true"><path d="M7 2v9M3.5 7.5 7 11l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>';

const canvas = document.querySelector('[data-film-canvas]');
if (canvas) {
  import('./film.js').then(({ createFilm }) => {
    film = createFilm(canvas, { reducedMotion: reduced });
    if (!film) { root.classList.add('no-webgl'); return; }
    film.setTheme(root.dataset.theme);
    update();
    // ?scene=N : affiche directement une scène (contrôle visuel)
    const q = new URLSearchParams(location.search).get('scene');
    if (q !== null) {
      const { top, span } = filmMetrics();
      const y = top + (span * Number(q)) / (N - 1);
      if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else window.scrollTo(0, y);
      update();
      film.setMorph(Number(q), true);
    }
  }).catch(() => root.classList.add('no-webgl'));
}

function filmMetrics() {
  const top = filmEl.offsetTop;
  const span = filmEl.offsetHeight - window.innerHeight;
  return { top, span };
}

function setActive(i) {
  if (i === active) return;
  active = i;
  scenes.forEach((s, k) => {
    s.classList.toggle('is-active', k === i);
    s.setAttribute('aria-hidden', k === i ? 'false' : 'true');
    s.inert = k !== i;
  });
  if (sceneIdx) sceneIdx.textContent = `${String(i + 1).padStart(2, '0')} / ${String(N).padStart(2, '0')}`;
  if (nextBtn) {
    const last = i === N - 1;
    nextLabel.textContent = last ? 'Voir le parcours' : `Suivant — ${scenes[i + 1].dataset.name}`;
    if (last) nextIdx.innerHTML = ARROW_DOWN;
    else nextIdx.textContent = String(i + 2).padStart(2, '0');
    nextBtn.classList.toggle('btn--solid', last);
    nextBtn.classList.toggle('btn--glass', !last);
  }
}

function update() {
  if (!filmEl) return;
  const { top, span } = filmMetrics();
  const p = Math.min(Math.max((window.scrollY - top) / span, 0), 1);
  const s = p * (N - 1);
  // plateaux : chaque scène tient un moment avant de basculer
  const i = Math.floor(s), f = s - i;
  const eased = i + Math.min(Math.max((f - 0.18) / 0.64, 0), 1);
  film?.setMorph(Math.min(eased, N - 1));
  segs.forEach((g, k) => g.style.setProperty('--p', String(Math.min(Math.max(s - k + 1, 0), 1))));
  setActive(Math.min(Math.round(eased), N - 1));
  const past = window.scrollY > top + filmEl.offsetHeight - window.innerHeight * 0.6;
  film?.setVisible(window.scrollY < top + filmEl.offsetHeight);
  header?.classList.toggle('is-solid', past);
}

nextBtn?.addEventListener('click', () => {
  const { top, span } = filmMetrics();
  if (active >= N - 1) {
    const el = document.querySelector('#parcours');
    scrollToY(el.getBoundingClientRect().top + window.scrollY);
  } else {
    scrollToY(top + (span * (active + 1)) / (N - 1));
  }
});

if (lenis) lenis.on('scroll', update);
window.addEventListener('scroll', update, { passive: true });
window.addEventListener('resize', update, { passive: true });
update();

// entrée du premier écran (une seule fois)
requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('is-ready')));

/* ───────── Horloges réelles ───────── */
const clocks = document.querySelectorAll('[data-clock]');
function tick() {
  const now = new Date();
  clocks.forEach((el) => {
    el.textContent = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: el.dataset.clock }).format(now);
  });
}
tick();
setInterval(tick, 1000);

const loadEl = document.querySelector('[data-load]');
window.addEventListener('load', () => {
  const nav = performance.getEntriesByType('navigation')[0];
  if (loadEl && nav) loadEl.textContent = `${Math.round(nav.loadEventStart || nav.domContentLoadedEventEnd)} ms`;
});

/* ───────── Nav : menu mobile et section courante ───────── */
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
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    navLinks.forEach((a) => a.setAttribute('aria-current', a.getAttribute('href') === `#${e.target.id}` ? 'true' : 'false'));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('main section[id]').forEach((s) => io.observe(s));

/* ───────── Schémas : paquets qui circulent ───────── */
const figs = [...document.querySelectorAll('[data-diagram]')];
const NS = 'http://www.w3.org/2000/svg';
// chaque figure a deux tracés (bureau / mobile) : on n'anime que celui qui est affiché
function buildPackets(svg) {
  const edges = [...svg.querySelectorAll('.dg-edge')];
  const layer = svg.querySelector('[data-packets]');
  return edges.map((path, k) => {
    const len = path.getTotalLength();
    const trail = document.createElementNS(NS, 'path');
    trail.setAttribute('class', 'dg-trail');
    trail.setAttribute('d', path.getAttribute('d'));
    const dot = document.createElementNS(NS, 'circle');
    dot.setAttribute('r', '2.6');
    dot.setAttribute('class', 'dg-packet');
    layer.append(trail, dot);
    return { path, len, trail, dot, offset: (k * 0.37) % 1, speed: 0.22 + ((k * 7) % 5) * 0.03 };
  });
}
figs.forEach((fig) => {
  const cache = new Map();
  const variants = [...fig.querySelectorAll('.dg')];
  function place(t) {
    const svg = variants.find((variant) => variant.getBoundingClientRect().width > 0);
    if (!svg) return;
    if (!cache.has(svg)) cache.set(svg, { packets: buildPackets(svg), scale: 0 });
    const state = cache.get(svg);
    const scale = svg.getScreenCTM().a;
    if (scale > 0 && scale !== state.scale) {
      // Les tirets suivent les unités du tracé ; seule l’épaisseur reste fixe à l’écran.
      svg.style.setProperty('--dg-trail-width', String(1.25 / scale));
      state.scale = scale;
    }
    state.packets.forEach((pk) => {
      const u = (t * pk.speed + pk.offset) % 1;
      const d = u * pk.len;
      const pt = pk.path.getPointAtLength(d);
      pk.dot.setAttribute('cx', pt.x);
      pk.dot.setAttribute('cy', pt.y);
      const tailLen = Math.min(d, 34);
      pk.trail.setAttribute('stroke-dasharray', `${tailLen} ${pk.len}`);
      pk.trail.setAttribute('stroke-dashoffset', tailLen - d);
      const fade = Math.min(u / 0.08, (1 - u) / 0.08, 1);
      pk.dot.style.opacity = fade;
      pk.trail.style.opacity = fade * 0.55;
    });
  }
  if (reduced) { place(0.35); window.addEventListener('resize', () => place(0.35), { passive: true }); return; }
  // le flux accélère quand on survole le projet, puis revient à son rythme
  let running = false, clock = 0, last = 0, mul = 1, mulTarget = 1, raf = 0;
  const host = fig.closest('.project') || fig;
  host.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') mulTarget = 3.2; });
  host.addEventListener('pointerleave', () => { mulTarget = 1; });
  const loop = (now) => {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    mul += (mulTarget - mul) * (1 - Math.exp(-dt * 5));
    clock += dt * mul;
    place(clock);
    raf = requestAnimationFrame(loop);
  };
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !running) { running = true; last = performance.now(); raf = requestAnimationFrame(loop); }
    else if (!e.isIntersecting && running) { running = false; cancelAnimationFrame(raf); }
  }, { threshold: 0.15 }).observe(fig);
  place(0.35);
});
