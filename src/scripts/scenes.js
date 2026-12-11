// Scènes des projets : l'animation ne tourne que lorsque la scène est dans la fenêtre (la piste glisse, donc on observe).
// La taille du texte est recalculée pour rester à 15 px à l’écran (13 px minimum sur mobile), quelle que soit l'échelle du dessin.
import { watchSchemas } from './schema3d-loader.js';

export function initScenes() {
  const scenes = [...document.querySelectorAll('.pscene')];
  if (!scenes.length) return;
  document.documentElement.classList.add('js-scenes');
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) e.target.classList.toggle('is-live', e.isIntersecting);
  }, { threshold: 0.2 });
  const ro = new ResizeObserver((entries) => {
    for (const e of entries) {
      const svg = e.target.querySelector('svg');
      const vb = svg?.viewBox.baseVal;
      if (!vb || !vb.width || !e.contentRect.width) continue;
      const scale = e.contentRect.width / vb.width;
      e.target.style.setProperty('--fs', `${Math.min(13, 15 / scale).toFixed(2)}px`);
    }
  });
  scenes.forEach((s) => { io.observe(s); ro.observe(s); });
  watchSchemas(scenes);
}
