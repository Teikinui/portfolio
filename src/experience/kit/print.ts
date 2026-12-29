/** Impression des plaques et gravure de la médaille, dessinées à la volée. */
import * as THREE from 'three';
import letters from '../data/letters.json';
import { certifications } from '../../content/portfolio';
import { PLAQUE } from '../plan';

const FONT = "'Geist Variable', system-ui, sans-serif";
function sheet(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d')!; g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'lighter'; draw(g);
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.flipY = false;
  return t;
}
const R = '#f00';

/** Les cinq plaques, côte à côte dans une seule image : une colonne chacune, en couleurs, à la même échelle que la pièce. */
export function plaquePrint(size: number) {
  const list = certifications.items, cw = size / list.length, u = cw / 400, h = (400 * (PLAQUE.h - 0.5)) / (PLAQUE.w - 0.5);
  const wrap = (g: CanvasRenderingContext2D, text: string) => text.split(' ').reduce<string[]>((rows, w) => { const last = rows.at(-1); if (last !== undefined && g.measureText(`${last} ${w}`).width < 340) rows[rows.length - 1] = `${last} ${w}`; else rows.push(w); return rows; }, []);
  const t = sheet(size, Math.round(h * u), (g) => {
    g.globalCompositeOperation = 'source-over'; g.fillStyle = '#e6eaee'; g.fillRect(0, 0, size, h * u); g.fillStyle = '#0a0c10';
    list.forEach((c, i) => {
      g.save(); g.translate(i * cw, 0); g.scale(u, u);
      let px = 56, lines: string[];
      do { px -= 2; g.font = `650 ${px}px ${FONT}`; g.letterSpacing = `${-px * 0.035}px`; lines = wrap(g, c.name); } while (lines.some((l) => g.measureText(l).width > 340) && px > 26);
      lines.forEach((l, k) => g.fillText(l, 30, 84 + k * px * 1.02));
      g.letterSpacing = '0px'; g.font = `500 29px ${FONT}`; const rows = wrap(g, c.org);
      rows.forEach((l, k) => g.fillText(l, 32, h - 36 - (rows.length - 1 - k) * 34));
      g.restore();
    });
  });
  t.colorSpace = THREE.SRGBColorSpace;
  // Les visuels arrivent après l'ouverture ; « multiply » efface leur fond blanc sur l'émail
  const g = (t.image as HTMLCanvasElement).getContext('2d')!;
  list.forEach((c, i) => {
    const img = new Image();
    img.onload = () => {
      const k = Math.min(300 / img.width, 230 / img.height) * u, w = img.width * k, hh = img.height * k;
      g.globalCompositeOperation = 'multiply'; g.drawImage(img, (i + 0.5) * cw - w / 2, (h * u) / 2 + 20 * u - hh / 2, w, hh); t.needsUpdate = true;
    };
    img.src = `./certs/${c.logo}`;
  });
  return t;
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
