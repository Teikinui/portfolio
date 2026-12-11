// A page can host several schematics; the ones on screen (three at most) own a WebGL context.
const candidates = new Map();
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const weakMobile = () => matchMedia('(pointer: coarse)').matches &&
  ((navigator.deviceMemory ?? 8) <= 2 || (navigator.hardwareConcurrency ?? 8) <= 2);
let pending, engine, stopped = false;

function load() {
  if (!pending) pending = import('./schema3d.js').then((module) => { engine = module; choose(); }).catch(() => { stopped = true; });
}

// Every schematic that is on screen gets its own context (a few at most), so none of them
// flips between its SVG fallback and the 3D view while the page scrolls.
const MAX_LIVE = 3;
const actives = new Map();

function choose() {
  const allowed = !stopped && !document.hidden && !reduced.matches && !weakMobile();
  for (const [fig, mounted] of actives) {
    const entry = candidates.get(fig);
    if (allowed && fig.isConnected && entry?.isIntersecting) continue;
    mounted.dispose();
    actives.delete(fig);
  }
  if (!allowed) return;
  const wanted = [...candidates].filter(([fig, entry]) =>
    !actives.has(fig) && fig.isConnected && fig.getClientRects().length && entry.isIntersecting)
    .sort((x, y) => y[1].intersectionRect.height * y[1].intersectionRect.width - x[1].intersectionRect.height * x[1].intersectionRect.width);
  if (wanted.length && !engine) { load(); return; }
  for (const [fig] of wanted) {
    if (actives.size >= MAX_LIVE) break;
    try {
      const dispose = engine.mountSchema(fig, () => { stopped = true; choose(); });
      if (dispose) actives.set(fig, { dispose });
      else { stopped = true; break; }
    } catch (error) {
      stopped = true;
      console.warn('Schéma 3D indisponible :', error);
      break;
    }
  }
}

const visibility = new IntersectionObserver((entries) => {
  entries.forEach((entry) => candidates.set(entry.target, entry));
  choose();
}, { rootMargin: '35% 0px', threshold: [0, .25, .5, .75, 1] });
const approach = new IntersectionObserver((entries) => {
  if (stopped || reduced.matches || weakMobile() || !entries.some((entry) => entry.isIntersecting)) return;
  approach.disconnect();
  load();
}, { rootMargin: '220px' });

export function watchSchemas(figures) {
  figures.forEach((figure) => { visibility.observe(figure); approach.observe(figure); });
}

reduced.addEventListener('change', choose);
document.addEventListener('visibilitychange', choose);
window.addEventListener('pagehide', () => { actives.forEach((m) => m.dispose()); actives.clear(); });
window.addEventListener('pageshow', choose);
