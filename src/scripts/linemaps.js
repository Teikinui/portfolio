// Vie des schémas : taille réelle du texte, tracé, paquets qui circulent sur les liens, train.
// Sans script, chaque schéma est déjà complet ; en mouvement réduit, rien ne circule.
const NS = 'http://www.w3.org/2000/svg';
const clamp01 = (v) => Math.min(Math.max(v, 0), 1);

export function visibleSvg(fig) {
  return [...fig.querySelectorAll(':scope > .lm-svg')].find((s) => s.getBoundingClientRect().width > 0) ?? null;
}

export function initLineMaps({ reduced }) {
  const figs = [...document.querySelectorAll('[data-lm]')];
  const states = new Map(figs.map((fig) => [fig, { draw: 1, visible: false, packets: null, svg: null, t0: 0 }]));

  /* Le texte garde sa taille réelle quelle que soit l'échelle du dessin.
     La largeur vient de la mise en page, pas de l'écran : une carte qui monte ou une fenêtre en retrait
     sont réduites par transformation, et leur texte doit rester à sa taille une fois arrivées. */
  const ro = new ResizeObserver((entries) => {
    for (const e of entries) {
      const svg = visibleSvg(e.target);
      if (!svg) continue;
      const vb = svg.viewBox.baseVal, w = e.contentBoxSize?.[0]?.inlineSize ?? e.contentRect.width;
      if (vb.width && w) e.target.style.setProperty('--lm-k', (w / vb.width).toFixed(3));
      const st = states.get(e.target);
      if (st && st.svg !== svg) { clearPackets(st); st.svg = svg; }
    }
  });
  figs.forEach((f) => ro.observe(f));

  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const st = states.get(e.target);
      if (st) st.visible = e.isIntersecting;
    }
    wake();
  }, { rootMargin: '80px 0px' });
  figs.forEach((f) => io.observe(f));

  /* Tracé : la valeur vient du défilement (sequences.js) ou d'une animation ponctuelle. */
  function setDraw(fig, v) {
    const st = states.get(fig);
    if (!st) return;
    const value = clamp01(v);
    if (Math.abs(value - st.draw) < 0.0005) return;
    st.draw = value;
    fig.style.setProperty('--draw', value.toFixed(4));
    if (fig.dataset.train !== undefined) placeTrain(fig, st, value);
    if (value < 0.999) clearPackets(st);
    wake();
  }
  function play(fig, duration = 1500) {
    if (reduced) { setDraw(fig, 1); return; }
    const st = states.get(fig);
    if (!st) return;
    const start = performance.now();
    st.playing = true;
    const step = (now) => {
      const k = clamp01((now - start) / duration);
      setDraw(fig, 1 - Math.pow(1 - k, 3));
      if (k < 1 && st.playing) requestAnimationFrame(step);
      else st.playing = false;
    };
    setDraw(fig, 0);
    requestAnimationFrame(step);
  }

  /* Le train suit la pointe du tracé (plan du parcours), puis fait la ligne en boucle. */
  function placeTrain(fig, st, value) {
    const svg = st.svg ?? visibleSvg(fig);
    const route = svg?.querySelector('[data-route]');
    const train = svg?.querySelector('.lm-train');
    if (!route || !train) return;
    const len = route.getTotalLength();
    const pt = route.getPointAtLength(len * value);
    train.setAttribute('cx', pt.x);
    train.setAttribute('cy', pt.y);
    fig.classList.toggle('has-train', value > 0.01);
  }

  /* Paquets : un point et sa traîne par ligne pleine, tant que le schéma est tracé et visible. */
  function buildPackets(st) {
    const svg = st.svg;
    const layer = svg.querySelector('[data-fx]');
    const lines = [...svg.querySelectorAll('.lm-line[data-flow]:not(.is-dash)')];
    st.packets = lines.map((path, k) => {
      const len = path.getTotalLength();
      const trail = document.createElementNS(NS, 'path');
      trail.setAttribute('class', 'lm-trail');
      trail.setAttribute('d', path.getAttribute('d'));
      const dot = document.createElementNS(NS, 'circle');
      dot.setAttribute('class', 'lm-packet');
      dot.setAttribute('r', '3');
      layer.prepend(trail, dot);
      return { path, len, trail, dot, offset: (k * 0.37) % 1, speed: 70 / Math.max(len, 60) };
    });
  }
  function clearPackets(st) {
    if (!st.packets) return;
    st.packets.forEach((p) => { p.trail.remove(); p.dot.remove(); });
    st.packets = null;
  }

  let raf = 0, last = 0, clock = 0;
  function active() {
    if (reduced || document.hidden) return [];
    return figs.filter((fig) => {
      const st = states.get(fig);
      return st.visible && st.draw >= 0.999 && fig.dataset.phase !== 'run' && fig.dataset.still === undefined;
    });
  }
  function loop(now) {
    raf = 0;
    const list = active();
    if (!list.length) { last = 0; return; }
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now;
    clock += dt;
    for (const fig of list) {
      const st = states.get(fig);
      st.svg ??= visibleSvg(fig);
      if (!st.svg) continue;
      if (!st.packets) buildPackets(st);
      for (const pk of st.packets) {
        const off = pk.path.classList.contains('is-off');
        const u = (clock * pk.speed + pk.offset) % 1;
        const d = u * pk.len;
        const pt = pk.path.getPointAtLength(d);
        pk.dot.setAttribute('cx', pt.x.toFixed(1));
        pk.dot.setAttribute('cy', pt.y.toFixed(1));
        const tail = Math.min(d, 38);
        pk.trail.setAttribute('stroke-dasharray', `${tail.toFixed(1)} ${pk.len.toFixed(1)}`);
        pk.trail.setAttribute('stroke-dashoffset', (tail - d).toFixed(1));
        const fade = off ? 0 : Math.min(u / 0.08, (1 - u) / 0.08, 1);
        pk.dot.style.opacity = fade;
        pk.trail.style.opacity = fade * 0.5;
      }
      if (fig.dataset.train !== undefined) {
        // une fois tracé, le train refait la ligne toutes les 9 secondes
        const cycle = (clock / 9) % 1;
        placeTrain(fig, st, cycle);
      }
    }
    raf = requestAnimationFrame(loop);
  }
  function wake() { if (!raf) raf = requestAnimationFrame(loop); }
  document.addEventListener('visibilitychange', wake);

  return { figs, states, setDraw, play, wake };
}
