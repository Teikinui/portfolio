// Vie de la page : entrée de l'accueil, titres masqués, cascade des colonnes, barre de progression,
// boutons magnétiques.
// Sans JS ou en mouvement réduit, les sections restent complètes et immobiles.

const STEP = 70;
const STEP_MAX = 400;
const clamp01 = (v) => Math.min(Math.max(v, 0), 1);

export function initLife({ reduced }) {
  if (reduced) return;
  const root = document.documentElement;
  maskTitles();
  cascade();
  reveal();
  root.classList.add('life');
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
    const vw = window.innerWidth;
    const reached = [];
    for (const el of pending) {
      // La page glisse de droite à gauche : un élément est atteint quand son bord gauche entre à l'écran.
      const { left, right, top } = el.getBoundingClientRect();
      if (left < vw * 0.96 && top < vh) reached.push({ el, passed: right <= 0 });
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
  // `rail:move` : posé par le rail une fois la piste déplacée (un `scroll` arriverait avant le déplacement).
  window.addEventListener('rail:move', request);
  window.addEventListener('resize', request, { passive: true });
  window.addEventListener('load', request, { once: true });
  setTimeout(request, 300);
  update();
}

/* ── Titres : chaque mot sort de son masque, mot après mot ── */
function maskTitles() {
  const titles = document.querySelectorAll('main .h2, main .display');
  titles.forEach((title) => {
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
    '.hero__copy > :not(h1)', '.hero__meta',
    '.skill', '.step', '.project__text',
    '.chapter__head .body', '.contact__mail', '.contact__actions .btn', '.contact__photo',
  ];
  groups.forEach((sel) => {
    document.querySelectorAll(`main ${sel}`).forEach((el) => {
      const siblings = [...el.parentElement.children].filter((c) => c.matches(sel));
      el.style.setProperty('--d', `${Math.min(siblings.indexOf(el) * STEP, STEP_MAX)}ms`);
      el.classList.add('rv');
    });
  });
}

/* ── Barre de progression, dans l'en-tête : sa valeur (--sp) est posée par le rail ── */
function progressBar() {
  const header = document.querySelector('[data-header]');
  if (!header) return;
  const bar = document.createElement('i');
  bar.className = 'page-progress';
  bar.setAttribute('aria-hidden', 'true');
  header.append(bar);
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
