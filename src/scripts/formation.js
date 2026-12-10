// Escalier du cursus : l'animation (CSS) ne tourne que lorsque la scène est visible ; la taille du texte suit l'échelle du dessin.
export function initFormation() {
  const scenes = [...document.querySelectorAll('[data-scene="formation"]')];
  if (!scenes.length) return;
  const io = new IntersectionObserver((es) => {
    for (const e of es) e.target.classList.toggle('is-live', e.isIntersecting);
  }, { threshold: 0.25 });
  const ro = new ResizeObserver((es) => {
    for (const e of es) {
      const vb = e.target.querySelector('svg')?.viewBox.baseVal;
      if (!vb?.width || !e.contentRect.width) continue;
      e.target.style.setProperty('--fs', `${(13.5 / (e.contentRect.width / vb.width)).toFixed(2)}px`);
    }
  });
  scenes.forEach((s) => { io.observe(s); ro.observe(s); });
}
