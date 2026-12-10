// Accueil : horloges Papeete / Paris, puis la scène 3D de Tahiti (chargée à part, three pèse lourd).
// L'épingle de Papeete donne à l'avion son point de décollage ; sans WebGL, elle suit le repli SVG.
export function initTahiti({ reduced }) {
  const hero = document.querySelector('[data-tahiti]');
  if (!hero) return;

  const fmt = new Map();
  const clocks = [...hero.querySelectorAll('[data-clock]')];
  const tick = () => {
    const now = new Date();
    for (const el of clocks) {
      const zone = el.dataset.clock;
      if (!fmt.has(zone)) fmt.set(zone, new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: zone }));
      el.textContent = fmt.get(zone).format(now);
    }
  };
  tick();
  setInterval(tick, 20000);

  const pin = hero.querySelector('[data-flight-origin]');
  const island = hero.querySelector('[data-tahiti-island]');
  const canvas = hero.querySelector('[data-tahiti-canvas]');
  const flat = hero.querySelector('[data-tahiti-fallback]');
  if (!pin || !island || !canvas) return;

  const setPin = (x, y) => {
    pin.style.left = `${x}px`;
    pin.style.top = `${y}px`;
    pin.classList.add('is-placed');
    window.dispatchEvent(new Event('flight:measure'));
  };

  // Repli : la position de Papeete se lit sur le dessin à plat.
  const pinOnFlat = () => {
    if (!flat) return;
    const box = island.getBoundingClientRect();
    const svg = flat.getBoundingClientRect();
    const [vx, vy, vw, vh] = flat.getAttribute('viewBox').split(' ').map(Number);
    const scale = Math.min(svg.width / vw, svg.height / vh);
    const left = svg.left + (svg.width - vw * scale) / 2;
    const top = svg.top + (svg.height - vh * scale) / 2;
    setPin(left - box.left + Number(flat.dataset.pinX) * vw * scale, top - box.top + Number(flat.dataset.pinY) * vh * scale);
  };

  pinOnFlat();
  window.addEventListener('resize', () => { if (!hero.classList.contains('is-3d')) pinOnFlat(); }, { passive: true });

  import('./tahiti-diorama.js')
    .then(({ mountTahiti }) => mountTahiti(canvas, { reduced, host: hero, onPin: setPin }))
    .catch(() => { hero.classList.remove('is-3d'); pinOnFlat(); });
}
