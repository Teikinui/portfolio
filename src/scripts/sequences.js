// Une seule boucle de défilement pilote toute la mise en scène :
// chaque section [data-seq] épinglée reçoit sa progression (0 → 1) et la traduit en variables CSS ;
// les schémas [data-draw="scroll"] se tracent en entrant ; le ciel change de formation par chapitre.
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const range = (p, a, b) => clamp((p - a) / (b - a));
const ease = (t) => 1 - Math.pow(1 - t, 3);

export function initSequences({ maps, motion }) {
  let sky = null;
  let vh = window.innerHeight;
  const wide = window.matchMedia('(min-width: 1000px)');

  /* Projets */
  const wins = [...document.querySelectorAll('.projects .project')];
  const names = [...document.querySelectorAll('.projects__name')];
  const dots = [...document.querySelectorAll('.projects__dots i')];
  let lastWin = -1;

  const career = document.querySelector('.lm--timeline');
  const handlers = {
    hero(el, p) {
      el.style.setProperty('--a', ease(range(p, 0, 0.4)).toFixed(4));
      el.style.setProperty('--b', ease(range(p, 0.1, 0.58)).toFixed(4));
      if (career) maps.setDraw(career, range(p, 0.42, 0.86));
    },
    projects(el, p) {
      if (!wide.matches) return;
      const N = wins.length;
      const q = range(p, 0.03, 0.95) * N;
      const cur = Math.min(N - 1, Math.floor(q));
      wins.forEach((w, i) => {
        const t = q - i;
        let y = 0, s = 1, o = 1;
        if (t < 0) { const k = clamp(-t); y = 34 * k; s = 1 - 0.04 * k; o = clamp(1 + t * 2.2); }
        else if (t > 1 && i < N - 1) { const k = clamp(t - 1); y = -7 * k - 1; s = 0.94 - 0.04 * k; o = clamp(0.55 - k * 0.55); }
        w.style.setProperty('--y', y.toFixed(2));
        w.style.setProperty('--s', s.toFixed(4));
        w.style.setProperty('--o', o.toFixed(3));
        w.style.zIndex = String(i === cur ? 30 : t < 0 ? 20 - i : 10 + i);
        w.inert = i !== cur;
        const map = w.querySelector('[data-lm]');
        if (map) maps.setDraw(map, range(t, -0.8, -0.06));
      });
      dots.forEach((d, i) => d.style.setProperty('--d', clamp(q - i).toFixed(3)));
      if (cur !== lastWin) {
        lastWin = cur;
        names.forEach((n, i) => n.classList.toggle('on', i === cur));
      }
    },
  };

  const seqs = [...document.querySelectorAll('[data-seq]')];
  const scrollMaps = [...document.querySelectorAll('[data-lm][data-draw="scroll"], [data-lm][data-draw="window"]')];
  const chapters = [...document.querySelectorAll('[data-sky]')];
  const header = document.querySelector('[data-header]');

  function frame() {
    vh = window.innerHeight;
    if (motion) {
      for (const el of seqs) {
        const r = el.getBoundingClientRect();
        if (r.bottom < -vh || r.top > vh * 2) continue;
        const span = r.height - vh;
        const p = span > 0 ? clamp(-r.top / span) : 0;
        handlers[el.dataset.seq]?.(el, p);
      }
      for (const fig of scrollMaps) {
        if (fig.dataset.draw === 'window' && wide.matches) continue;
        const r = fig.getBoundingClientRect();
        if (r.bottom < -vh * 0.5 || r.top > vh * 1.2) continue;
        maps.setDraw(fig, (vh * 0.94 - r.top) / (Math.min(r.height, vh * 0.8) * 0.85));
      }
    }
    // Ciel : la formation du chapitre qui occupe le milieu de l'écran (le plus précis l'emporte).
    if (sky) {
      let chosen = null;
      for (const el of chapters) {
        const r = el.getBoundingClientRect();
        if (r.top <= vh * 0.5 && r.bottom > vh * 0.5) chosen = el;
      }
      if (chosen) {
        sky.setMorph(Number(chosen.dataset.sky));
        sky.setDim(Number(chosen.dataset.skyDim ?? 1));
        sky.setShift(Number(chosen.dataset.skyX ?? 0), Number(chosen.dataset.skyY ?? 0));
      }
    }
    header?.classList.toggle('is-solid', window.scrollY > 24);
  }

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; frame(); });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  wide.addEventListener('change', () => {
    wins.forEach((w) => { w.inert = false; ['--y', '--s', '--o'].forEach((k) => w.style.removeProperty(k)); w.style.zIndex = ''; });
    onScroll();
  });

  // Prise de contrôle des schémas tracés au défilement : ils partent de zéro.
  if (motion) {
    scrollMaps.forEach((fig) => maps.setDraw(fig, 0));
    if (career) maps.setDraw(career, 0);
  }
  frame();

  return {
    setSky(s) { sky = s; frame(); },
    frame: onScroll,
  };
}
