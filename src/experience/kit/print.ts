/** Impressions : circuit, gravures et étiquettes, dessinés à la volée. R = piste sous vernis, G = métal nu, B = sérigraphie. */
import * as THREE from 'three';
import tahiti from '../data/tahiti.json';
import letters from '../data/letters.json';
import { certifications } from '../../content/portfolio';
import { PLAQUE } from '../plan';
import { BOARD, CPU } from '../sets/computer';
import { rng } from '../swarm/random';

const FONT = "'Geist Variable', system-ui, sans-serif", MONO = "'IBM Plex Mono', monospace";
function sheet(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d')!; g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'lighter'; draw(g);
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.flipY = false;
  return t;
}
const R = '#f00', G = '#0f0', B = '#00f';

/**
 * Le circuit de la carte. Ses pistes suivent les courbes de niveau de Tahiti : la carte mère
 * de l'ouverture porte déjà l'île d'où tout part.
 */
export function boardPrint(size: number) {
  return sheet(size, size, (g) => {
    const s = size / 2048, r = rng(7); g.scale(s, s); g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = R; g.lineWidth = 3.4;
    const k = 1500 / tahiti.n, ox = 330, oy = 560;
    for (const l of tahiti.lines) {
      g.beginPath();
      for (let i = 0; i < l.pts.length; i += 2) {
        const q = 14, x = ox + Math.round((l.pts[i] / 20) * k / q) * q, y = oy + Math.round((l.pts[i + 1] / 20) * k / q) * q;
        if (i) g.lineTo(x, y); else g.moveTo(x, y);
      }
      g.stroke();
    }
    // Bus parallèles, coudes à 45°
    for (let b = 0; b < 26; b++) {
      const n = 4 + Math.floor(r() * 9), p = 11, vert = r() < 0.5;
      const a = 60 + r() * 1900, u0 = r() * 900, u1 = u0 + 300 + r() * 900, d = (r() - 0.5) * 460, m = u0 + (u1 - u0) * (0.2 + r() * 0.5);
      for (let i = 0; i < n; i++) {
        const o = i * p, e = m + (d > 0 ? -o : o), pts = [[u0, a + o], [e, a + o], [e + Math.abs(d), a + o + d], [u1 + Math.abs(d), a + o + d]];
        g.strokeStyle = R; g.beginPath();
        pts.forEach(([x, y], j) => { const [X, Y] = vert ? [y, x] : [x, y]; if (j) g.lineTo(X, Y); else g.moveTo(X, Y); });
        g.stroke();
        const [ex, ey] = pts[3]; g.fillStyle = G; g.beginPath(); g.arc(vert ? ey : ex, vert ? ex : ey, 5, 0, 7); g.fill();
      }
    }
    for (let i = 0; i < 900; i++) { g.fillStyle = G; g.beginPath(); g.arc(r() * 2048, r() * 2048, 2.6 + r() * 2.4, 0, 7); g.fill(); }
    for (let i = 0; i < 240; i++) {
      const x = r() * 2000, y = r() * 2000, w = 12 + r() * 22; g.fillStyle = G;
      if (r() < 0.5) { g.fillRect(x, y, w * 0.5, w); g.fillRect(x + w, y, w * 0.5, w); } else { g.fillRect(x, y, w, w * 0.5); g.fillRect(x, y + w, w, w * 0.5); }
      if (r() < 0.4) { g.strokeStyle = B; g.lineWidth = 2; g.strokeRect(x - 7, y - 7, w * 2 + 12, w * 2 + 12); }
    }
    g.fillStyle = B; g.font = `500 30px ${MONO}`;
    ['TD-2026', 'TAHITI 17°39′S 149°25′O', 'PARIS 48°48′N 2°21′E', 'IDENTITY', 'NETWORK', 'STORAGE', 'COMPUTE'].forEach((t, i) => g.fillText(t, 90 + (i % 2) * 1180, 90 + i * 290));
    // Capot du processeur : gravé à sa propre place, sur un fond vierge
    const w = (2.6 / BOARD.w) * 2048, h = (2.6 / BOARD.d) * 2048, x = (CPU[0] / BOARD.w + 0.5) * 2048 - w / 2, y = (CPU[2] / BOARD.d + 0.5) * 2048 - h / 2;
    g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(x - 6, y - 6, w + 12, h + 12);
    g.save(); g.translate(x, y); g.scale(w / 512, h / 512); engraving(g); g.restore();
  });
}
function engraving(g: CanvasRenderingContext2D) {
  g.fillStyle = R; g.strokeStyle = R; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  g.font = `700 236px ${FONT}`; g.letterSpacing = '-14px'; g.fillText('TD', 250, 318);
  g.letterSpacing = '0px'; g.font = `400 25px ${MONO}`; g.fillText('TAHITI', 118, 452); g.fillText('PARIS', 402, 452);
  g.lineWidth = 3; g.beginPath(); g.moveTo(182, 444); g.lineTo(344, 444); g.stroke();
  g.lineWidth = 2; for (const [x, y] of [[40, 40], [472, 40], [40, 472], [472, 472]]) { g.beginPath(); g.arc(x, y, 9, 0, 7); g.stroke(); }
}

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
