import * as T from 'three';

// Textures procédurales et avion : aucune image téléchargée.
export const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export const tex = (c, srgb = true) => {
  const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
};
const rnd = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

// Façade de baie : porte perforée (hexagones) ou serveurs 1U visibles. `em` éclaire les trous et les LED.
export function rackFace(kind) {
  const W = 256, H = 704, c = cv(W, H), g = c.getContext('2d'), e = cv(W, H), h = e.getContext('2d');
  g.fillStyle = '#070c10'; g.fillRect(0, 0, W, H); h.fillStyle = '#000'; h.fillRect(0, 0, W, H);
  if (kind === 'perf') {
    const gr = g.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, '#2b3940'); gr.addColorStop(.5, '#3a4a52'); gr.addColorStop(1, '#27343b');
    g.fillStyle = gr; g.fillRect(8, 8, W - 16, H - 16);
    for (let y = 24, row = 0; y < H - 20; y += 9, row++) {
      for (let x = 24 + (row % 2) * 5; x < W - 24; x += 10) {
        g.fillStyle = '#03060a'; g.beginPath(); g.arc(x, y, 3.2, 0, 7); g.fill();
        const k = rnd(x * 3 + y * 7);
        if (k < .55) { h.fillStyle = `rgba(${k < .08 ? '255,170,90' : '60,170,210'},${.18 + k * .6})`; h.beginPath(); h.arc(x, y, 2.5, 0, 7); h.fill(); }
      }
    }
    g.strokeStyle = '#6f858d'; g.lineWidth = 5; g.strokeRect(6, 6, W - 12, H - 12);
    g.fillStyle = '#b4c3c8'; g.fillRect(W - 30, H / 2 - 56, 8, 112); g.fillStyle = '#e9f2f3'; g.fillRect(W - 29, H / 2 - 55, 2, 110);
    for (const y of [H / 4, H * .75]) { g.fillStyle = '#7d9199'; g.fillRect(8, y - 8, 14, 16); }
  } else {
    const n = 16, u = (H - 28) / n;
    g.fillStyle = '#10181d'; g.fillRect(6, 6, W - 12, H - 12);
    for (let i = 0; i < n; i++) {
      const y = 14 + i * u, k = rnd(i + 9);
      const gr = g.createLinearGradient(0, y, 0, y + u); gr.addColorStop(0, '#5e6e76'); gr.addColorStop(.5, '#3d4a51'); gr.addColorStop(1, '#2a353b');
      g.fillStyle = gr; g.fillRect(16, y + 2, W - 32, u - 4);
      g.fillStyle = '#8fa1a8'; g.fillRect(16, y + 2, W - 32, 1.5);
      g.fillStyle = '#9fb0b6'; g.fillRect(12, y + 5, 6, u - 10); g.fillRect(W - 18, y + 5, 6, u - 10);
      const bays = k < .5 ? 6 : 4;
      for (let b = 0; b < bays; b++) {
        const bx = 34 + b * ((W - 110) / bays), bw = (W - 110) / bays - 5;
        g.fillStyle = '#0b1115'; g.fillRect(bx, y + 6, bw, u - 12);
        g.fillStyle = '#1b262c'; g.fillRect(bx + 1, y + 7, bw - 2, 3);
        h.fillStyle = rnd(i * 9 + b) < .3 ? '#ffa85a' : '#48e0a2'; h.fillRect(bx + bw - 5, y + u - 11, 3, 3);
      }
      for (let v = 0; v < 6; v++) { g.fillStyle = '#12191d'; g.fillRect(W - 70 + v * 7, y + 7, 3, u - 14); }
      h.fillStyle = '#4de7a9'; h.beginPath(); h.arc(W - 22, y + u / 2, 2.4, 0, 7); h.fill();
    }
    g.strokeStyle = '#5b6f77'; g.lineWidth = 6; g.strokeRect(3, 3, W - 6, H - 6);
  }
  return { map: tex(c), em: tex(e) };
}

export function floorTile() {
  const c = cv(256, 256), g = c.getContext('2d');
  g.fillStyle = 'rgba(8,15,19,.74)'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(${90 + rnd(i) * 80},${110 + rnd(i + 3) * 60},120,${rnd(i + 7) * .05})`; g.fillRect(rnd(i + 11) * 256, rnd(i + 13) * 256, 1 + rnd(i + 17) * 3, 1); }
  g.strokeStyle = 'rgba(95,125,135,.9)'; g.lineWidth = 4; g.strokeRect(0, 0, 256, 256);
  g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 2; g.strokeRect(4, 4, 248, 248);
  for (const [x, y] of [[20, 20], [236, 20], [20, 236], [236, 236]]) { g.fillStyle = 'rgba(120,150,158,.9)'; g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); }
  return tex(c);
}

export function wallTexture() {
  const c = cv(256, 256), g = c.getContext('2d');
  g.fillStyle = '#15242c'; g.fillRect(0, 0, 256, 256);
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,255,255,.05)'); gr.addColorStop(1, 'rgba(0,0,0,.25)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = '#0a141a'; g.lineWidth = 4; g.strokeRect(0, 0, 256, 256);
  g.strokeStyle = '#2b4350'; g.lineWidth = 1.5; g.strokeRect(8, 8, 240, 240);
  for (let y = 24; y < 240; y += 14) { g.fillStyle = '#0c171d'; g.fillRect(40, y, 176, 4); }
  return tex(c);
}

export function glowTexture() {
  const c = cv(64, 64), g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.18, 'rgba(255,255,255,.55)'); r.addColorStop(.5, 'rgba(255,255,255,.12)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64); return tex(c);
}

export function cloudTexture(seed) {
  const c = cv(256, 160), g = c.getContext('2d');
  for (let i = 0; i < 26; i++) {
    const x = 50 + rnd(seed * 31 + i) * 156, y = 70 + (rnd(seed * 17 + i + 5) - .35) * 58, r = 22 + rnd(seed * 7 + i + 9) * 34;
    const gr = g.createRadialGradient(x, y - r * .2, r * .1, x, y, r);
    gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(.6, 'rgba(236,246,252,.55)'); gr.addColorStop(1, 'rgba(210,230,245,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
  const sh = g.createLinearGradient(0, 70, 0, 160); sh.addColorStop(0, 'rgba(120,160,200,0)'); sh.addColorStop(1, 'rgba(120,160,200,.35)');
  g.globalCompositeOperation = 'source-atop'; g.fillStyle = sh; g.fillRect(0, 70, 256, 90);
  return tex(c);
}

export function containerTexture(color) {
  const c = cv(256, 128), g = c.getContext('2d');
  g.fillStyle = color; g.fillRect(0, 0, 256, 128);
  for (let x = 0; x < 256; x += 8) { g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x, 6, 3, 116); g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(x + 3, 6, 2, 116); }
  g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(0, 0, 256, 6); g.fillRect(0, 122, 256, 6);
  for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(0,0,0,${rnd(i) * .09})`; g.fillRect(rnd(i + 2) * 256, rnd(i + 5) * 128, 2 + rnd(i + 8) * 14, 1); }
  g.fillStyle = 'rgba(255,255,255,.88)'; g.font = '700 15px monospace'; g.fillText('CTR 4021', 16, 24);
  const t = tex(c); t.wrapS = t.wrapT = T.RepeatWrapping; return t;
}

// Plaque rétro-éclairée gravée dans le décor (texte réel, rendu en texture).
export function signTexture(text, w, h, { kicker = '', accent = '#83cdd4', bg = '#07161c', size = 92 } = {}) {
  const W = 1024, H = Math.round(1024 * h / w), c = cv(W, H), g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(255,255,255,.1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.strokeStyle = accent; g.lineWidth = 7; g.strokeRect(6, 6, W - 12, H - 12);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  let s = Math.min(size, H * .6); g.font = `700 ${s}px system-ui, sans-serif`;
  while (g.measureText(text).width > W - 90 && s > 24) { s -= 3; g.font = `700 ${s}px system-ui, sans-serif`; }
  g.fillStyle = '#f4fbf8'; g.fillText(text, W / 2, kicker ? H * .6 : H / 2);
  if (kicker) { g.fillStyle = accent; g.font = `600 ${Math.max(22, H * .2)}px monospace`; g.fillText(kicker, W / 2, H * .22); }
  return tex(c);
}
