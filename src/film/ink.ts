/**
 * Chrome compile lui aussi des shaders, la première fois qu'il peint un texte à demi révélé ou un voile
 * à demi transparent : environ 100 ms à chaque fois, en plein défilement. On lui fait peindre ces états
 * pendant le chargement, sur des copies presque invisibles, retirées aussitôt.
 */
const STATES = [[0.2, 0], [0.45, 0], [0.75, 0], [0.95, 0], [1, 0], [1, 0.05], [1, 0.3], [1, 0.7]];

export function warmInk() {
  const host = document.createElement('div');
  host.className = 'ink'; host.setAttribute('aria-hidden', 'true'); host.inert = true;
  for (const id of ['hero', 'school', 'award', 'cloud']) {
    const copy = document.querySelector(`[data-beat="${id}"]`)?.cloneNode(true) as HTMLElement | undefined;
    if (!copy) continue;
    copy.removeAttribute('id'); copy.removeAttribute('data-beat'); copy.querySelectorAll('[id]').forEach((e) => e.removeAttribute('id'));
    host.append(copy);
  }
  document.body.append(host);
  const copies = [...host.children] as HTMLElement[];
  let frame = 0, raf = 0;
  const step = () => {
    const state = STATES[frame >> 1];
    if (!state) { host.remove(); return; }
    for (const c of copies) { c.style.setProperty('--in', String(state[0])); c.style.setProperty('--out', String(state[1])); }
    frame++; raf = requestAnimationFrame(step);
  };
  step();
  return () => { cancelAnimationFrame(raf); host.remove(); };
}
