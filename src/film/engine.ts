/**
 * Relie le défilement au film : Lenis lisse la molette, ScrollTrigger pilote la timeline,
 * et chaque texte reçoit deux variables CSS (--in, --out) calculées depuis la même position.
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { buildTimeline, state } from '../experience/director';
import { BEATS, CHAPTERS, homelabStep, landing, type BeatId } from '../experience/chapters';

export const visible = new Set<BeatId>();
let lenis: Lenis | null = null, settle: (() => void) | null = null, travelling: gsap.core.Tween | null = null;
const maxScroll = () => document.documentElement.scrollHeight - window.innerHeight;
const currentP = () => (window.scrollY / Math.max(1, maxScroll())) * 100;
const screens = (dp: number) => (Math.abs(dp) / 100) * (maxScroll() / window.innerHeight);
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Place le film à une position, sans aucun lissage. */
function cutTo(p: number) {
  lenis?.scrollTo((p / 100) * maxScroll(), { immediate: true, force: true });
  ScrollTrigger.update(); settle?.();
}
/** Prise de vue figée par la scène au moment du départ (voir Shutter). */
export const shutter: { request: ((shot: HTMLCanvasElement | null) => void) | null } = { request: null };
const freeze = () => new Promise<HTMLCanvasElement | null>((done) => { const t = setTimeout(() => { shutter.request = null; done(null); }, 250); shutter.request = (c) => { clearTimeout(t); done(c); }; });

/**
 * Navigation directe. Un saut court se fait en défilant ; un long se fond dans l'image d'arrivée
 * puis finit sur le vrai mouvement de caméra. Moins d'une seconde et demie dans tous les cas.
 */
export async function goTo(p: number, immediate = false) {
  if (!lenis) return;
  travelling?.kill();
  if (immediate) { cutTo(p); return; }
  const d = p - currentP(), n = screens(d), to = (p / 100) * maxScroll();
  if (n < 0.01) return;
  if (n <= 2.2) { lenis.scrollTo(to, { force: true, duration: 0.7 + n * 0.3, easing: ease }); return; }
  const shot = await freeze(), scene = shot?.parentElement, main = document.querySelector('main');
  const lead = Math.min(2.4, Math.abs(d) * 0.3) * Math.sign(d);
  main?.setAttribute('data-cut', '');
  if (shot && scene) { shot.style.visibility = 'visible'; travelling = gsap.fromTo(shot, { opacity: 1, scale: 1 }, { opacity: 0, scale: matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 1.05, duration: 0.8, ease: 'power2.inOut', onComplete: () => { shot.style.visibility = 'hidden'; }, onInterrupt: () => { shot.style.visibility = 'hidden'; } }); }
  cutTo(p - lead);
  lenis?.scrollTo(to, { force: true, duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 3) });
  setTimeout(() => main?.removeAttribute('data-cut'), 260);
}
export const pauseScroll = (on: boolean) => (on ? lenis?.stop() : lenis?.start());

export function startFilm() {
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  history.scrollRestoration = 'manual';
  lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.95, autoRaf: false, anchors: false });
  if (document.querySelector('dialog[open]')) lenis.stop();
  const raf = (t: number) => lenis?.raf(t * 1000);
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);

  const tl = buildTimeline();
  const trigger = ScrollTrigger.create({ trigger: document.documentElement, start: 0, end: () => maxScroll(), scrub: 0.75, animation: tl, invalidateOnRefresh: false });
  settle = () => { trigger.update(); trigger.getTween()?.progress(1); };

  const root = document.documentElement;
  const beats = [...document.querySelectorAll<HTMLElement>('[data-beat]')].map((el) => {
    const id = el.dataset.beat as BeatId, [a, b] = BEATS[id], len = b - a;
    return { el, id, a, b, fi: Math.min(0.95, len * 0.32), fo: Math.min(0.7, len * 0.24), last: -1, lastOut: -1, on: false, steps: el.querySelector<HTMLElement>('.steps') };
  });
  const lab = [...document.querySelectorAll<HTMLElement>('[data-lab-step]')];
  const rail = [...document.querySelectorAll<HTMLElement>('[data-chapter]')];
  // --p ne va qu'à ceux qui la lisent : posée sur la racine, elle ferait recalculer tout le document à chaque image.
  const bar = document.querySelector<HTMLElement>('.rail__bar');
  let lastP = -1, chapter = '', day = false, step = -1, place = '', later = 0;

  /** L'adresse suit le film : actualiser la page ou partager le lien ramène au même endroit. */
  const remember = () => {
    const id = place, url = id && id !== 'hero' ? `#${id}` : location.pathname + location.search;
    history.replaceState({ p: Math.round(currentP() * 100) / 100 }, '', url);
  };
  const paint = () => {
    const p = state.p;
    if (Math.abs(p - lastP) < 0.0004) return;
    lastP = p;
    let here = '';
    for (const b of beats) {
      const i = b.a === 0 ? 1 : Math.min(1, Math.max(0, (p - b.a) / b.fi));
      const o = b.b === 100 ? 0 : Math.min(1, Math.max(0, (p - (b.b - b.fo)) / b.fo));
      // 3 décimales suffisent : chaque pas de 0,001 représente moins de 0,05 px sur un écran de 800 px, invisible à l'œil et sans sous-pixel qui tremble.
      if (i !== b.last) b.el.style.setProperty('--in', i.toFixed(3));
      if (o !== b.lastOut) b.el.style.setProperty('--out', o.toFixed(3));
      b.last = i; b.lastOut = o;
      if (b.steps && i > 0 && o < 1) b.steps.style.setProperty('--p', ((p - b.a) / (b.b - b.a)).toFixed(4));
      const on = i > 0.02 && o < 0.98;
      if (on !== b.on) { b.on = on; b.el.toggleAttribute('data-on', on); if (on) visible.add(b.id); else visible.delete(b.id); }
      if (p >= b.a - 0.6) here = b.id;
    }
    if (here !== place) { place = here; clearTimeout(later); later = window.setTimeout(remember, 260); }
    if (lab.length) { const s = homelabStep(p); if (s !== step) { step = s; lab.forEach((el, i) => { el.toggleAttribute('data-current', i === s); el.toggleAttribute('data-done', i < s); const btn = el.querySelector('button'); if (i === s) btn?.setAttribute('aria-current', 'step'); else btn?.removeAttribute('aria-current'); }); } }
    bar?.style.setProperty('--p', (p / 100).toFixed(4));
    const isDay = state.day > 0.5;
    if (isDay !== day) { day = isDay; root.classList.toggle('day', day); }
    const now = CHAPTERS.find((c) => p < c.to) ?? CHAPTERS[CHAPTERS.length - 1];
    if (now.id !== chapter) {
      chapter = now.id;
      for (const r of rail) { const active = r.dataset.chapter === chapter; r.toggleAttribute('data-active', active); if (active) r.setAttribute('aria-current', 'step'); else r.removeAttribute('aria-current'); }
    }
  };
  gsap.ticker.add(paint);

  // Au clavier : atteindre un élément hors champ amène la caméra jusqu'à lui.
  const onFocus = (e: FocusEvent) => {
    const el = (e.target as HTMLElement).closest?.<HTMLElement>('[data-beat]');
    if (!el || el.hasAttribute('data-on')) return;
    const p = landing(el.dataset.beat!);
    if (p !== undefined) void goTo(p, true);
  };
  document.addEventListener('focusin', onFocus);

  const jump = () => {
    const p = landing(location.hash.slice(1));
    if (p === undefined) return false;
    cutTo(p); return true;
  };
  ScrollTrigger.refresh();
  const direct = new URLSearchParams(location.search).get('p');
  const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined, kept = (history.state as { p?: number } | null)?.p;
  if (direct) cutTo(Number(direct));
  else if (kept !== undefined && nav && nav.type !== 'navigate') cutTo(kept);
  else if (!jump()) window.scrollTo(0, 0);
  const onHash = () => { const p = landing(location.hash.slice(1)); if (p !== undefined) void goTo(p); };
  window.addEventListener('hashchange', onHash);
  window.addEventListener('pagehide', remember);
  paint();

  return () => {
    gsap.ticker.remove(raf); gsap.ticker.remove(paint); clearTimeout(later);
    document.removeEventListener('focusin', onFocus); window.removeEventListener('hashchange', onHash); window.removeEventListener('pagehide', remember);
    trigger.kill(); tl.kill(); lenis?.destroy(); lenis = null; settle = null;
  };
}
