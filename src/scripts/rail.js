// Le rail : le portfolio défile de droite à gauche, et un avion en est le fil conducteur.
// Sur grand écran, le défilement vertical est converti en glissement horizontal (la piste est épinglée).
// Sur mobile ou écran bas, la piste est un défilement horizontal natif, au doigt.
// L'avion décolle de Papeete, reste autour du centre et dessine ses figures dans les nuages,
// puis se pose sur l'adresse e-mail. Une pastille raconte l'histoire à chaque escale
// (`data-story`). Sans script, la piste reste un défilement horizontal natif et lisible.
import '../styles/rail.css';
import '../styles/flight.css';
import { planFlight, planeOrientation, flightAnchor } from './flight-plan.js';

const NS = 'http://www.w3.org/2000/svg';
const el = (name, attrs = {}, parent) => {
  const node = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  parent?.append(node);
  return node;
};
const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);
const HEAD = 0.5; // ancre centrale, hors décollage et atterrissage

export function initRail({ reduced, scrollTo }) {
  const rail = document.querySelector('[data-rail]');
  const stick = rail?.querySelector('[data-stick]');
  const track = rail?.querySelector('[data-track]');
  const svg = track?.querySelector('[data-flight]');
  if (!rail || !stick || !track || !svg) return null;

  const root = document.documentElement;
  const header = document.querySelector('[data-header]');
  const navLinks = [...document.querySelectorAll('.nav__links a')];
  const chapters = [...track.querySelectorAll('section[id]')];

  // Dessin de l'avion : des blocs carrés, comme l'île. Le nez pointe vers +x, centre en (0, 0).
  const stops = el('g', { class: 'flight__stops' }, svg);
  const trails = [0.24, 0.38, 0.54, 0.72].map((o) => el('path', { class: 'flight__trail', style: `opacity:${o}` }, svg));
  const plane = el('g', { class: 'flight__plane' }, svg);
  const airframe = el('g', { class: 'flight__airframe' }, plane);
  const block = (cls, x, y, w, h) => el('rect', { class: cls, x, y, width: w, height: h }, airframe);
  block('fl-hull', -28, -6, 56, 12);
  block('fl-hull', 28, -4, 4, 8);
  block('fl-glass', 14, -4, 8, 4);
  block('fl-wing', -10, 6, 18, 4);
  block('fl-wing', -6, 10, 8, 4);
  block('fl-wing', -34, -4, 6, 8);
  block('fl-fin', -32, -16, 4, 10);
  block('fl-fin', -28, -12, 4, 6);

  const story = document.createElement('div');
  story.className = 'flight__story';
  story.setAttribute('aria-hidden', 'true');
  story.setAttribute('aria-live', 'off');
  track.append(story);

  let pinned = false;
  let pos = 0;
  let max = 0;
  let vw = 0;
  let railTop = 0;
  let queued = false;
  let needsMeasure = true;
  // tracé
  let P = []; // points { t, x, y }, t est monotone même dans les figures
  let S = []; // longueur cumulée
  let figures = []; // figures actives du trajet aller
  let forwardPlan, returnPlan;
  let lastFigure = null;
  let rollAnimation = null;
  let originX = 0;
  let endHeadX = 0;
  let lagMax = 0;
  let yTop = 0;
  let stories = []; // { x, text, dot, on }
  let shown = '';
  let wanted = '';
  let storyW = 0;
  // lissage
  const cur = { a: 0, roll: 0, flip: 1, x: 0, y: 0, px: 0, py: 0, v: 0, init: false };
  const goal = { a: 0, roll: 0, flip: 1, x: 0, y: 0, px: 0, py: 0, v: 0 };
  let looping = false;
  let lastPos = 0;
  let lastScrollT = 0;
  let direction = 1;
  let smoothing = false;
  let lastT = 0;

  const trackLeft = () => track.getBoundingClientRect().left;
  const trackTop = () => track.getBoundingClientRect().top;

  function buildPath(ox, oy, ex, ey, yMin, yMax) {
    const tl = trackLeft();
    const loopZones = [...track.querySelectorAll('.interlude')].map((n) => { const r = n.getBoundingClientRect(); return [r.left - tl, r.right - tl]; });
    const tt = trackTop();
    const avoidRects = [...track.querySelectorAll('.col h1, .col h2, .col h3')].map((node) => {
      const r = node.getBoundingClientRect();
      return [r.left - tl, r.right - tl, r.top - tt, r.bottom - tt];
    });
    const options = { ox, oy, ex, ey, yMin, yMax, viewportWidth: vw, reduced, loopZones, avoidRects };
    const withLengths = (plan) => {
      const lengths = [0];
      for (let i = 1; i < plan.P.length; i++) lengths.push(lengths[i - 1] + Math.hypot(plan.P[i].x - plan.P[i - 1].x, plan.P[i].y - plan.P[i - 1].y));
      return { ...plan, lengths };
    };
    forwardPlan = withLengths(planFlight(options));
    returnPlan = reduced ? forwardPlan : withLengths(planFlight({ ...options, skipFigures: true }));
    ({ P, figures } = forwardPlan); S = forwardPlan.lengths;
    trails.forEach((tr) => tr.removeAttribute('d'));
    lastFigure = null;
  }

  function lower(s) { // premier indice dont S >= s
    let lo = 0; let hi = S.length - 1;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (S[mid] >= s) hi = mid; else lo = mid + 1; }
    return lo;
  }
  function pointAt(s) {
    const i = Math.max(1, lower(s));
    const a = P[i - 1]; const b = P[i];
    const d = S[i] - S[i - 1];
    const u = d > 0 ? clamp((s - S[i - 1]) / d, 0, 1) : 0;
    return [a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u];
  }
  function progressAt(t) {
    let lo = 0; let hi = P.length - 1;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (P[mid].t < t) lo = mid + 1; else hi = mid; }
    const i = Math.max(1, lo);
    return S[i - 1] + (S[i] - S[i - 1]) * clamp((t - P[i - 1].t) / (P[i].t - P[i - 1].t), 0, 1);
  }

  function measure() {
    needsMeasure = false;
    pinned = window.innerWidth >= 861 && window.innerHeight >= 620;
    root.classList.toggle('rail-pinned', pinned);
    if (!pinned) { rail.style.height = ''; track.style.transform = ''; }
    else if (stick.scrollLeft) stick.scrollLeft = 0; // le hash ne doit pas décaler la piste deux fois

    vw = stick.clientWidth;
    const vh = stick.clientHeight;
    const width = track.offsetWidth;
    max = Math.max(0, width - vw);
    if (pinned) {
      rail.style.height = `${max + vh}px`;
      railTop = rail.getBoundingClientRect().top + window.scrollY;
    }
    svg.setAttribute('viewBox', `0 0 ${width} ${track.offsetHeight}`);
    svg.style.width = `${width}px`;

    const tl = trackLeft();
    const tt = trackTop();
    const firstCol = track.querySelector('.col');
    const laneY = firstCol ? firstCol.getBoundingClientRect().top - tt : 112;
    const yMin = Math.max(laneY - 68, vh * .23); // zone dégagée sous l'en-tête
    const yMax = Math.min(track.offsetHeight - 56, vh * .77);

    const pin = track.querySelector('[data-flight-origin]');
    const placed = pin?.classList.contains('is-placed');
    const pr = pin?.getBoundingClientRect();
    const ox = placed ? pr.left - tl : vw * 0.62;
    const oy = placed ? pr.top - tt - 10 : vh * 0.45;
    const endEl = track.querySelector('[data-flight-end]');
    const er = endEl?.getBoundingClientRect();
    const ex = er ? Math.max(er.left - tl + Math.min(er.width, 240) * 0.4, ox + 200) : width - 120;
    const ey = er ? er.top - tt - 10 : vh - 140;
    originX = ox;
    yTop = yMin - 28;
    buildPath(ox, oy, ex, ey, yMin, yMax);
    lagMax = Math.max(0, vw * HEAD - ox);
    endHeadX = ex;

    stops.replaceChildren();
    stories = [...track.querySelectorAll('[data-story]')].map((node) => {
      const x = node.getBoundingClientRect().left - tl + 0.5;
      const gap = node.classList.contains('interlude');
      const dot = x > 8 && !gap ? el('circle', { class: 'flight__stop', cx: x, cy: laneY, r: 3.5 }, stops) : null;
      return { x, text: gap ? '' : node.dataset.story || '', dot, on: false };
    });
    update();
  }

  function setStory(text) {
    if (text === wanted) return;
    wanted = text;
    story.style.opacity = '0';
    setTimeout(() => {
      shown = wanted;
      story.textContent = shown;
      storyW = story.offsetWidth;
      story.style.opacity = shown ? '1' : '0';
      request();
    }, shown ? 140 : 0);
  }

  function update() {
    queued = false;
    if (needsMeasure) { measure(); return; }
    pos = pinned ? clamp(window.scrollY - railTop, 0, max) : stick.scrollLeft;
    if (pinned) {
      if (stick.scrollLeft) stick.scrollLeft = 0;
      track.style.transform = `translate3d(${-pos}px,0,0)`;
    }
    const tl = trackLeft();

    const prog = max > 0 ? pos / max : 1;
    const lag = lagMax * Math.max(0, 1 - pos / (vw * 0.5));
    const extra = Math.max(0, endHeadX - (max + vw * HEAD));
    const headX = pos + vw * (reduced ? HEAD : flightAnchor(prog)) + prog * extra - lag;

    const now = performance.now();
    const delta = pos - lastPos;
    if (!reduced && Math.abs(delta) > .5) {
      direction = Math.sign(delta);
      goal.v = clamp(delta / Math.max(16, now - lastScrollT) * 35, -1, 1);
    } else goal.v = 0;
    lastPos = pos;
    lastScrollT = now;
    const activePlan = direction < 0 && !reduced ? returnPlan : forwardPlan;
    ({ P, figures } = activePlan); S = activePlan.lengths;
    const total = S[S.length - 1];
    const s = progressAt(clamp(headX, originX, endHeadX));
    const [x, y] = pointAt(s);
    const [bx, by] = pointAt(Math.max(0, s - 4));
    const [fx, fy] = pointAt(Math.min(total, s + 4));
    // Un miroir horizontal change le cap sans jamais présenter le ventre de l'avion.
    const figure = direction > 0 && !reduced ? figures.find((f) => headX >= f.from && headX <= f.to) : null;
    looping = figure?.kind === 'loop' || figure?.kind === 'double-loop';
    if (figure?.kind === 'roll' && lastFigure !== figure) {
      rollAnimation = airframe.animate([
        { transform: 'rotate(0deg)' }, { transform: 'rotate(90deg)' },
        { transform: 'rotate(180deg)' }, { transform: 'rotate(270deg)' }, { transform: 'rotate(360deg)' }
      ], { duration: 700, easing: 'linear' }); // à l'envers < 0,4 s
    }
    if (direction < 0) rollAnimation?.cancel();
    lastFigure = figure;
    const orientation = reduced ? { flip: 1, pitch: 0, roll: 0 } : planeOrientation({
      tangent: { x: fx - bx, y: fy - by }, direction, inLoop: looping
    });
    if (!looping && Math.abs(cur.a) > Math.PI / 2) cur.a = 0;

    const tail = Math.max(0, s - (reduced ? 12 : 32));
    const reverse = direction < 0 && !reduced;
    trails.forEach((tr, k) => {
      if (reduced && k) { tr.removeAttribute('d'); return; }
      const from = reverse ? Math.min(total, s + 32 + (total - s - 32) * k / trails.length) : reduced ? 0 : tail * k / trails.length;
      const to = reverse ? Math.min(total, s + 32 + (total - s - 32) * (k + 1) / trails.length) : reduced ? tail : tail * (k + 1) / trails.length;
      if (to <= from) { tr.removeAttribute('d'); return; }
      const a = pointAt(from), b = pointAt(to);
      let d = `M${a[0].toFixed(1)} ${a[1].toFixed(1)}`;
      for (let i = lower(from); i < P.length && S[i] < to; i++) d += `L${P[i].x.toFixed(1)} ${P[i].y.toFixed(1)}`;
      tr.setAttribute('d', `${d}L${b[0].toFixed(1)} ${b[1].toFixed(1)}`);
      tr.style.opacity = reduced ? '.55' : '';
    });

    let current = null;
    for (const st of stories) {
      const on = headX >= st.x;
      if (st.dot && on !== st.on) st.dot.classList.toggle('is-passed', on);
      if (on && !st.on && !reduced) airframe.animate([
        { transform: 'rotate(0deg)' }, { transform: 'rotate(-8deg)' }, { transform: 'rotate(0deg)' }
      ], { duration: 450, easing: 'ease-out' });
      st.on = on;
      if (on) current = st;
    }
    setStory(current ? current.text : '');
    const w = storyW || 200;
    goal.px = clamp(x - pos - w / 2, 12, Math.max(12, vw - w - 12)) + pos;
    goal.py = Math.max(88, yTop - 86); // bande libre sous la nav, au-dessus des titres
    goal.x = x; goal.y = y;
    cur.x = x; cur.y = y; // garde l'avion au bout exact de sa traînée, même après un grand scroll
    goal.a = orientation.pitch * Math.PI / 180;
    goal.roll = (orientation.roll + (looping ? 0 : goal.v * 5)) * Math.PI / 180;
    goal.flip = orientation.flip;
    if (!cur.init || reduced) {
      cur.a = goal.a; cur.roll = goal.roll; cur.flip = goal.flip;
      cur.x = goal.x; cur.y = goal.y;
      cur.v = 0; cur.px = goal.px; cur.py = goal.py; cur.init = true; applySmooth();
    }
    else startSmoothing();
    drawPlane();

    root.style.setProperty('--px', pos.toFixed(1));
    root.style.setProperty('--sp', max > 0 ? (pos / max).toFixed(4) : '0');
    header?.classList.toggle('is-solid', pos > 24);
    let currentCh = null;
    for (const c of chapters) if (c.getBoundingClientRect().left - tl <= pos + vw * 0.45) currentCh = c;
    navLinks.forEach((a) => a.setAttribute('aria-current', currentCh && a.getAttribute('href') === `#${currentCh.id}` ? 'true' : 'false'));
    window.dispatchEvent(new Event('rail:move'));
  }
  function drawPlane() {
    const dx = reduced || pos === 0 || pos === max ? 0 : cur.v * 18;
    const px = pos === 0 || pos === max ? cur.x : clamp(cur.x + dx, pos + vw * .25, pos + vw * .75);
    const rotation = looping ? cur.a * 180 / Math.PI : clamp((cur.a + cur.roll) * 180 / Math.PI, -15, 15);
    plane.setAttribute('transform', `translate(${px.toFixed(1)} ${cur.y.toFixed(1)}) rotate(${rotation.toFixed(1)}) scale(${cur.flip.toFixed(3)} 1)`);
  }
  function applySmooth() {
    story.style.transform = `translate3d(${cur.px.toFixed(1)}px,${cur.py.toFixed(1)}px,0)`;
  }
  function startSmoothing() {
    if (smoothing) return;
    smoothing = true;
    lastT = performance.now();
    requestAnimationFrame(smoothStep);
  }
  function smoothStep(now) {
    const k = 1 - Math.exp(-Math.min((now - lastT) / 1000, 0.05) * 12);
    lastT = now;
    let da = goal.a - cur.a;
    da = Math.atan2(Math.sin(da), Math.cos(da));
    cur.a += da * k;
    cur.roll += (goal.roll - cur.roll) * k;
    cur.flip += (goal.flip - cur.flip) * k;
    cur.px += (goal.px - cur.px) * k;
    cur.py += (goal.py - cur.py) * k;
    cur.v += (goal.v - cur.v) * k;
    goal.v *= 1 - k * .85;
    drawPlane();
    applySmooth();
    if (Math.abs(da) < 0.002 && Math.abs(goal.roll - cur.roll) < .002 && Math.abs(goal.flip - cur.flip) < .005 && Math.abs(goal.x - cur.x) < .4 && Math.abs(goal.y - cur.y) < .4 && Math.abs(goal.px - cur.px) < 0.4 && Math.abs(goal.py - cur.py) < 0.4 && Math.abs(cur.v) < .01) {
      cur.a = goal.a; cur.roll = goal.roll; cur.flip = goal.flip; cur.x = goal.x; cur.y = goal.y; cur.px = goal.px; cur.py = goal.py;
      drawPlane();
      applySmooth();
      smoothing = false;
      return;
    }
    requestAnimationFrame(smoothStep);
  }

  function request() { if (!queued) { queued = true; requestAnimationFrame(update); } }
  function remeasure() { needsMeasure = true; request(); }

  // Position de l'élément dans la piste (indépendante du glissement en cours).
  function goTo(target, instant = false) {
    const node = typeof target === 'string' ? document.querySelector(target) : target;
    if (!node || !track.contains(node)) return false;
    const x = node.getBoundingClientRect().left - trackLeft();
    const to = clamp(x - 56, 0, max);
    if (pinned) scrollTo(railTop + to, instant);
    else stick.scrollTo({ left: to, behavior: reduced || instant ? 'auto' : 'smooth' });
    return true;
  }
  const goTop = (instant = false) => {
    if (pinned) scrollTo(0, instant);
    else stick.scrollTo({ left: 0, behavior: reduced || instant ? 'auto' : 'smooth' });
  };

  window.addEventListener('scroll', request, { passive: true });
  stick.addEventListener('scroll', () => {
    // Un focus clavier peut faire défiler la piste épinglée : on le convertit en défilement de page.
    if (pinned && stick.scrollLeft !== 0) {
      stick.scrollLeft = 0;
      const active = document.activeElement;
      if (active && track.contains(active)) goTo(active, true);
    }
    request();
  }, { passive: true });
  // Piste native sur grand écran bas : la molette fait glisser de droite à gauche.
  stick.addEventListener('wheel', (e) => {
    if (pinned || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
    const before = stick.scrollLeft;
    stick.scrollLeft += e.deltaY;
    if (stick.scrollLeft !== before) e.preventDefault();
  }, { passive: false });
  window.addEventListener('resize', remeasure, { passive: true });
  window.addEventListener('flight:measure', remeasure);
  // Une adresse avec ancre (#projets) ouvre la piste au bon endroit, une fois la mise en page mesurée.
  const openHash = () => {
    remeasure();
    if (location.hash.length > 1) setTimeout(() => goTo(location.hash, true), 120);
  };
  if (document.readyState === 'complete') openHash();
  else window.addEventListener('load', openHash, { once: true });
  new ResizeObserver(remeasure).observe(track);
  document.fonts?.ready.then(remeasure);
  setTimeout(remeasure, 1400); // les révélations ont fini de bouger
  remeasure();

  return { goTo, goTop };
}
