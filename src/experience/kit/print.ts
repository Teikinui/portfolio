/** Gravures des plaques et de la médaille, dessinées à la volée. */
import * as THREE from 'three';
import letters from '../data/letters.json';
import { certifications } from '../../content/portfolio';
import { PLAQUE } from '../plan';
import { rng } from '../swarm/random';

const FONT = "'Geist Variable', system-ui, sans-serif";
function sheet(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d')!; g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'lighter'; draw(g);
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.flipY = false;
  return t;
}
const R = '#f00';

/** Les cinq plaques, côte à côte dans une seule image : une colonne chacune, à la même échelle que la pièce. */
export function plaquePrint(size: number) {
  const list = certifications.items, W = size, H = Math.round((size / list.length) * ((PLAQUE.h - 0.5) / (PLAQUE.w - 0.5)));
  return sheet(W, H, (g) => {
    const cw = W / list.length, u = cw / 400, r = rng(5);
    list.forEach((c, i) => {
      g.save(); g.translate(i * cw, 0); g.scale(u, u); const h = H / u;
      g.fillStyle = R; g.strokeStyle = R; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
      let px = 56; const words = c.name.split(' ');
      const wrap = () => { g.font = `650 ${px}px ${FONT}`; g.letterSpacing = `${-px * 0.035}px`; const lines: string[] = []; for (const w of words) { const last = lines[lines.length - 1]; if (last !== undefined && g.measureText(`${last} ${w}`).width < 336) lines[lines.length - 1] = `${last} ${w}`; else lines.push(w); } return lines; };
      let lines = wrap(); while (lines.some((l) => g.measureText(l).width > 340) && px > 26) { px -= 2; lines = wrap(); }
      lines.forEach((l, k) => g.fillText(l, 30, 84 + k * px * 1.02));
      g.letterSpacing = '0px'; g.font = `500 27px ${FONT}`; const org = c.org.split(' '), rows: string[] = [];
      for (const w of org) { const last = rows[rows.length - 1]; if (last !== undefined && g.measureText(`${last} ${w}`).width < 336) rows[rows.length - 1] = `${last} ${w}`; else rows.push(w); }
      rows.forEach((l, k) => g.fillText(l, 32, h - 36 - (rows.length - 1 - k) * 32));
      // Guillochis : un tracé propre à chaque plaque
      g.lineWidth = 1.5; const top = 84 + lines.length * px * 1.02 + 6, bottom = h - 84 - rows.length * 32, f = 2 + Math.floor(r() * 5), ph = r() * 6;
      for (let l = 0; l < 26; l++) { g.beginPath(); for (let x = 32; x <= 368; x += 6) { const t = (x - 32) / 336, env = Math.sin(t * Math.PI), y = top + (bottom - top) * (0.5 + 0.44 * env * Math.sin(t * f * 2.2 + ph + l * 0.12)); if (x > 32) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke(); }
      g.restore();
    });
  });
}

/** Gravure de la médaille : accolades du logo et texte circulaire. */
export function medalPrint(size: number) {
  return sheet(size, size, (g) => {
    const s = size / 1024; g.scale(s, s); g.fillStyle = R; g.strokeStyle = R; g.textAlign = 'center'; g.textBaseline = 'middle';
    const around = (t: string, rad: number, start: number, px: number, flip: boolean, gap: number) => {
      g.font = `600 ${px}px ${FONT}`; let a = start; const w = [...t].map((c) => g.measureText(c).width + gap), total = w.reduce((x, y) => x + y, 0) / rad;
      a -= (flip ? -1 : 1) * total / 2;
      [...t].forEach((c, i) => { const h = w[i] / rad / 2; a += (flip ? -1 : 1) * h; g.save(); g.translate(512 + Math.cos(a) * rad, 512 + Math.sin(a) * rad); g.rotate(a + (flip ? -1 : 1) * Math.PI / 2); g.fillText(c, 0, 0); g.restore(); a += (flip ? -1 : 1) * h; });
    };
    around('PRIX DE LA MEILLEURE PRÉSENTATION', 424, -Math.PI / 2, 52, false, 7);
    around('EPITECH', 424, Math.PI / 2, 52, true, 26);
    for (const r of [476, 372]) { g.lineWidth = 5; g.beginPath(); g.arc(512, 512, r, 0, 7); g.stroke(); }
    for (let i = 0; i < 180; i++) { const a = (i / 180) * Math.PI * 2; g.lineWidth = 2; g.beginPath(); g.moveTo(512 + Math.cos(a) * 484, 512 + Math.sin(a) * 484); g.lineTo(512 + Math.cos(a) * 498, 512 + Math.sin(a) * 498); g.stroke(); }
    const u = 330 / letters.height;
    for (const [i, dx] of [[0, -150], [letters.shapes.length - 1, 150]] as const) {
      const sh = letters.shapes[i]; g.beginPath();
      for (let k = 0; k < sh.outer.length; k += 2) { const x = 512 + dx + (sh.outer[k] - sh.x) * u, y = 512 + (sh.outer[k + 1] - letters.height / 2) * u; if (k) g.lineTo(x, y); else g.moveTo(x, y); }
      g.fill();
    }
    g.font = `700 236px ${FONT}`; g.fillText('1', 512, 524);
  });
}
