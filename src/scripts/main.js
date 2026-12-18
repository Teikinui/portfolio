import Lenis from 'lenis';
import { initUI } from './ui.js';
import { initLineMaps } from './linemaps.js';
import { initSequences } from './sequences.js';
import { initSkills } from './skills.js';

const root = document.documentElement;
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const motion = root.classList.contains('motion');

const lenis = reduced ? null : new Lenis({ lerp: 0.1, smoothWheel: true });
if (lenis) {
  const raf = (time) => { lenis.raf(time); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
}
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

let sky = null;
const maps = initLineMaps({ reduced });
const seq = initSequences({ maps, motion });
if (lenis) lenis.on('scroll', seq.frame);
initUI({ reduced, lenis, onTheme: (t) => sky?.setTheme(t) });
initSkills({ reduced, maps });

/* Le ciel se charge à part : la page reste complète sans WebGL. */
const canvas = document.querySelector('[data-sky-canvas]');
if (canvas) {
  import('./sky.js').then(({ createSky }) => {
    sky = createSky(canvas, { reducedMotion: reduced });
    if (!sky) { root.classList.add('no-webgl'); return; }
    sky.setTheme(root.dataset.theme);
    seq.setSky(sky);
  }).catch(() => root.classList.add('no-webgl'));
}
