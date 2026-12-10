import Lenis from 'lenis';
import { initLife } from './life.js';
import { initRail } from './rail.js';
import { initTahiti } from './tahiti.js';
import { initProjectHover } from './project-hover.js';
import { initScenes } from './scenes.js';
import { initFormation } from './formation.js';
import { initSkills } from './skills.js';
import { initParcours } from './parcours.js';

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;
initLife({ reduced });
initTahiti({ reduced });
initProjectHover({ reduced });
initScenes();
initFormation();
initSkills();
initParcours({ reduced });

/* ───────── Thème ───────── */
const toggle = document.querySelector('[data-theme-toggle]');

function applyTheme(theme, animate) {
  if (animate) {
    document.body.classList.add('theme-anim');
    setTimeout(() => document.body.classList.remove('theme-anim'), 700);
  }
  root.dataset.theme = theme;
  toggle?.setAttribute('aria-label', theme === 'dark' ? 'Passer en thème clair' : 'Passer en thème sombre');
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0a2a30' : '#f7f3e2');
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

/* ───────── Défilement : la page glisse de droite à gauche, le fil la suit ───────── */
const lenis = reduced ? null : new Lenis({ duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 4) });
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
if (lenis) {
  const raf = (time) => { lenis.raf(time); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
}
function scrollToY(y, instant = false) {
  if (instant) { lenis?.scrollTo(y, { immediate: true }); window.scrollTo(0, y); }
  else if (lenis) lenis.scrollTo(y, { duration: 1.6 });
  else window.scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' });
}
const rail = initRail({ reduced, scrollTo: scrollToY });

document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    const el = id.length > 1 && document.querySelector(id);
    if (!el || !rail) return;
    e.preventDefault();
    if (id === '#top') rail.goTop();
    else rail.goTo(el);
    if (el.tabIndex < 0 && !el.matches('a,button,input')) el.setAttribute('tabindex', '-1');
    setTimeout(() => el.focus({ preventScroll: true }), 900);
  });
});

// entrée de l'accueil (une seule fois)
requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('is-ready')));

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
