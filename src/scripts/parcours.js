// Parcours : frise et étapes se jouent à l'arrivée (classe .is-live, posée une seule fois).
import '../styles/parcours.css';

export function initParcours({ reduced }) {
  const targets = [...document.querySelectorAll('[data-frise], #parcours .step')];
  const when = document.querySelector('[data-frise-when]');
  if (when) when.textContent = new Date() < new Date(2027, 0, 1) ? '· à venir' : '· en cours';
  if (reduced || !targets.length || !('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('pj');
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      io.unobserve(e.target);
      e.target.classList.add('is-live');
      const b = e.target.querySelector('[data-count]');
      if (b) count(b);
    }
  }, { threshold: 0.25 });
  targets.forEach((t) => io.observe(t));
}

// 0 → n en 1,1 s ; le texte final reste dans le DOM, le compteur animé est masqué aux lecteurs d'écran.
function count(b) {
  const n = +b.dataset.count;
  const final = b.textContent;
  const suffix = final.replace(/[\d\s\u00a0\u202f]/g, '');
  const fmt = new Intl.NumberFormat('fr-FR');
  b.style.minWidth = `${b.offsetWidth}px`;
  const live = document.createElement('span');
  live.setAttribute('aria-hidden', 'true');
  const real = document.createElement('span');
  real.className = 'pj-sr';
  real.textContent = final;
  b.textContent = '';
  b.append(real, live);
  const t0 = performance.now();
  const tick = (now) => {
    const k = Math.min((now - t0) / 1100, 1);
    const v = Math.round(n * (1 - Math.pow(1 - k, 3)));
    live.textContent = fmt.format(v) + (k < 1 ? '' : suffix);
    if (k < 1) requestAnimationFrame(tick);
    else { b.textContent = final; b.style.minWidth = ''; }
  };
  requestAnimationFrame(tick);
}
