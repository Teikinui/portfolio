// Vie de la page sous le film : titres masqués, cascade des blocs, traits qui se tracent,
// paragraphes qui s'allument au défilement, barre de progression, boutons magnétiques.
// Sans JS ou en mouvement réduit, les sections restent complètes et immobiles.

const STEP = 70;
const STEP_MAX = 400;
const clamp01 = (v) => Math.min(Math.max(v, 0), 1);

export function initLife({ reduced }) {
  if (reduced) return;
  const root = document.documentElement;
  maskTitles();
  cascade();
  rules();
  reveal();
  root.classList.add('life');
  lightParagraphs();
  progressBar();
  magnets();
}

/* ── Révélation : classe is-in quand l'élément entre dans l'écran, une seule fois ── */
function reveal() {
  const pending = new Set(document.querySelectorAll('.mw-ready, .rv, .rl'));
  let queued = false;

  function update() {
    queued = false;
    const vh = window.innerHeight;
    const reached = [];
    for (const el of pending) {
      const { top, bottom } = el.getBoundingClientRect();
      if (top < vh) reached.push({ el, passed: bottom <= 0 });
    }
    for (const { el, passed } of reached) {
      if (passed) el.classList.add('is-instant');
      el.classList.add('is-in');
      pending.delete(el);
    }
  }

  // Le navigateur peut suivre une ancre après le premier calcul.
  function request() {
    if (queued || !pending.size) return;
    queued = true;
    requestAnimationFrame(update);
  }
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request, { passive: true });
  window.addEventListener('load', request, { once: true });
  setTimeout(request, 300);
  update();
}

/* ── Titres : chaque mot sort de son masque, mot après mot ── */
function maskTitles() {
  const titles = document.querySelectorAll('main .h2, main .display');
  titles.forEach((title) => {
    if (title.closest('[data-film]')) return;
    const walker = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    let rank = 0;
    nodes.forEach((node) => {
      if (!node.nodeValue.trim()) return;
      const frag = document.createDocumentFragment();
      node.nodeValue.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.append(document.createTextNode(part)); return; }
        const mask = document.createElement('span');
        mask.className = 'mw';
        const word = document.createElement('span');
        word.textContent = part;
        word.style.setProperty('--w', String(Math.min(rank++ * STEP, STEP_MAX)) + 'ms');
        mask.append(word);
        frag.append(mask);
      });
      node.replaceWith(frag);
    });
    title.classList.add('mw-ready');
  });
}

/* ── Cascade : blocs et listes arrivent l'un après l'autre ── */
function cascade() {
  const groups = [
    '.skill', '.job', '.project__text', '.edu', '.certs',
    '.section__head .body', '.contact__mail', '.contact__actions .btn', '.contact__photo',
  ];
  groups.forEach((sel) => {
    document.querySelectorAll(`main ${sel}`).forEach((el) => {
      const siblings = [...el.parentElement.children].filter((c) => c.matches(sel));
      el.style.setProperty('--d', `${Math.min(siblings.indexOf(el) * STEP, STEP_MAX)}ms`);
      el.classList.add('rv');
    });
  });
}

/* ── Traits : les filets des en-têtes de section et du parcours se tracent de gauche à droite ── */
function rules() {
  const els = [...document.querySelectorAll('main .section__head, main .job')];
  els.forEach((el) => el.classList.add('rl'));
}

/* ── Paragraphes d'introduction : les mots passent du gris au ton normal pendant le défilement ── */
function lightParagraphs() {
  const paras = [...document.querySelectorAll('main .section__head .body')];
  const items = paras.map((p) => {
    const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    const words = [];
    nodes.forEach((node) => {
      const frag = document.createDocumentFragment();
      node.nodeValue.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.append(document.createTextNode(part)); return; }
        const span = document.createElement('span');
        span.className = 'lw';
        span.textContent = part;
        words.push(span);
        frag.append(span);
      });
      node.replaceWith(frag);
    });
    p.classList.add('lit-ready');
    return { p, words, last: -1 };
  });
  if (!items.length) return;

  let queued = false;
  function update() {
    queued = false;
    const vh = window.innerHeight;
    items.forEach((it) => {
      const r = it.p.getBoundingClientRect();
      // 0 quand le paragraphe touche le bas de l'écran, 1 quand il atteint 45 % de la hauteur
      const prog = clamp01((vh * 0.92 - r.top) / (vh * 0.47));
      const n = it.words.length;
      const key = Math.round(prog * 1000);
      if (key === it.last) return;
      it.last = key;
      it.words.forEach((w, i) => {
        const start = (i / n) * 0.7;
        w.style.setProperty('--l', clamp01((prog - start) / 0.3).toFixed(3));
      });
    });
  }
  const request = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request, { passive: true });
  update();
}

/* ── Barre de progression de la page, dans l'en-tête ── */
function progressBar() {
  const header = document.querySelector('[data-header]');
  if (!header) return;
  const bar = document.createElement('i');
  bar.className = 'page-progress';
  bar.setAttribute('aria-hidden', 'true');
  header.append(bar);
  let queued = false;
  function update() {
    queued = false;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.setProperty('--sp', max > 0 ? clamp01(window.scrollY / max).toFixed(4) : '0');
  }
  const request = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request, { passive: true });
  update();
}

/* ── Boutons magnétiques : quelques pixels vers le pointeur, retour amorti (souris seulement) ── */
function magnets() {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const MAX = 6;
  document.querySelectorAll('.btn, .contact__mail').forEach((el) => {
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
    const loop = () => {
      x += (tx - x) * 0.18;
      y += (ty - y) * 0.18;
      el.style.setProperty('--mx', `${x.toFixed(2)}px`);
      el.style.setProperty('--my', `${y.toFixed(2)}px`);
      if (Math.abs(tx - x) > 0.05 || Math.abs(ty - y) > 0.05) raf = requestAnimationFrame(loop);
      else raf = 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
    el.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = el.getBoundingClientRect();
      tx = clamp01((e.clientX - r.left) / r.width) * 2 * MAX - MAX;
      ty = clamp01((e.clientY - r.top) / r.height) * 2 * MAX - MAX;
      const scale = MAX / Math.max(MAX, Math.hypot(tx, ty));
      tx *= scale;
      ty *= scale;
      kick();
    });
    el.addEventListener('pointerleave', () => { tx = 0; ty = 0; kick(); });
  });
}
