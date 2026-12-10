// Tahiti en voxels : la vraie silhouette de l'île (Tahiti Nui, l'isthme, Tahiti Iti) extrudée en dalle épaisse,
// posée sur un liseré de lagon, comme une maquette isométrique. Chaque lieu du réseau porte un mât ;
// des arcs les relient, et leurs paquets circulent.
// Le fil de la page part du mât de Papeete : la scène tourne de quelques degrés autour de sa verticale,
// donc ce point reste immobile à l'écran.
import {
  AmbientLight, BoxGeometry, CanvasTexture, CatmullRomCurve3, Color, DirectionalLight, Group,
  InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshLambertMaterial, OrthographicCamera, PlaneGeometry,
  Scene, SphereGeometry, SRGBColorSpace, TubeGeometry, Vector3, WebGLRenderer,
} from 'three';
import { signedDistance, places, links, coast } from '../data/tahiti.js';

/* ───────── Repère : la carte de Tahiti (u est, v nord) devient la grille de voxels ───────── */
const S = 12; // voxels par unité de carte
const U0 = -3.9; // bord ouest du cadre
const V0 = -2.7; // bord sud du cadre ; z croît vers le nord, la caméra regarde l'île depuis le nord-est
export const DIMS = { GX: 96, GY: 76, GZ: 68, NX: 94, NZ: 65, LAND: 10, SHELF: 6 };
const { GX, GY, GZ, NX, NZ, LAND, SHELF } = DIMS;
export const gridToMap = (x, z) => [U0 + (x + 0.5) / S, V0 + (z + 0.5) / S];
const toGrid = (u, v) => [Math.floor((u - U0) * S), Math.floor((v - V0) * S)];

const hash = (x, y, z) => { const h = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453; return h - Math.floor(h); };
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
function vnoise(x, y) {
  const xi = Math.floor(x); const yi = Math.floor(y);
  const u = (x - xi) ** 2 * (3 - 2 * (x - xi)); const v = (y - yi) ** 2 * (3 - 2 * (y - yi));
  const h = (a, b) => hash(a, 3, b);
  return mix(mix(h(xi, yi), h(xi + 1, yi), u), mix(h(xi, yi + 1), h(xi + 1, yi + 1), u), v);
}
const fbm = (x, y) => (0.5 * vnoise(x, y) + 0.25 * vnoise(x * 2, y * 2) + 0.125 * vnoise(x * 4, y * 4)) / 0.875;

const C = {
  sand: 0xe9dca4, sand2: 0xd6c88c, beach: 0xf6efc6, grass: 0x44a53e, grass2: 0x2f8a35, jungle: 0x1f6b2d, rock: 0x8b8e72, dirt: 0x8b6b3d,
  paleRock: 0x9ab08a, lagoon: 0x35c4c0, lagoon2: 0x1fa6ad, white: 0xf7f6ee, trunk: 0x8e7a5c, trunk2: 0x6f5e44, frond: 0x30ab3c,
  frond2: 0x1e8a32, coco: 0x5a3a1a, woodDark: 0x6e4a26, falls: 0x66c2f5, foam: 0xeaf8ff, red: 0xe4474f, grey: 0xa7b6c0,
};

/* ───────── Relief ───────── */
// Orohena et ses voisins sur Tahiti Nui, le Roonui sur Tahiti Iti. [u, v, hauteur, étalement]
const PEAKS = [[-1.37, 0.75, 1.0, 0.9], [-2.22, 1.4, 0.55, 0.5], [-0.72, 1.25, 0.6, 0.5], [2.38, -1.5, 0.7, 0.7], [1.5, -1.0, 0.3, 0.4]];
const coastDistance = (u, v) => signedDistance(u, v) + 0.03 * (fbm(u * 3.1 + 4, v * 3.1 - 2) - 0.5);

function landHeight(u, v, d) {
  let m = 0;
  for (const [pu, pv, h, s] of PEAKS) m += h * Math.exp(-((u - pu) ** 2 + (v - pv) ** 2) / (2 * s * s));
  const ridged = 1 - Math.abs(2 * fbm(u * 1.8, v * 1.8) - 1);
  return LAND + Math.round(smooth(0, 0.35, d) * (1 + 27 * m * (0.5 + 0.6 * ridged) + 2 * fbm(u * 4, v * 4)));
}

/* ───────── Grille de voxels ───────── */
function createGrid() {
  const grid = new Uint32Array(GX * GY * GZ);
  const at = (x, y, z) => x + GX * (y + GY * z);
  const inside = (x, y, z) => x >= 0 && y >= 0 && z >= 0 && x < GX && y < GY && z < GZ;
  const api = {
    grid, at,
    set(x, y, z, c) { if (inside(x, y, z)) grid[at(x, y, z)] = (c | 0x1000000) >>> 0; },
    has(x, y, z) { return inside(x, y, z) && grid[at(x, y, z)] !== 0; },
    box(x0, y0, z0, x1, y1, z1, c) {
      for (let z = z0; z < z1; z++) for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) api.set(x, y, z, typeof c === 'function' ? c(x, y, z) : c);
    },
  };
  return api;
}

export function buildDiorama() {
  const g = createGrid();
  const { set, box } = g;
  const ground = new Uint8Array(NX * NZ);
  const dist = new Float32Array(NX * NZ);
  const gi = (x, z) => x + NX * z;
  const dAt = (x, z) => dist[gi(x, z)];
  const gAt = (x, z) => ground[gi(x, z)];

  /* Dalle : strates de sable sur les flancs, terre et forêt dessus, liseré de lagon autour */
  for (let z = 0; z < NZ; z++) {
    for (let x = 0; x < NX; x++) {
      const [u, v] = gridToMap(x, z);
      const d = coastDistance(u, v);
      dist[gi(x, z)] = d;
      let h = 0;
      if (d > 0) h = landHeight(u, v, d);
      else if (d > -0.3) h = SHELF;
      ground[gi(x, z)] = h;
      for (let y = 0; y < h; y++) {
        let c;
        if (h === SHELF) c = y < SHELF - 1 ? (y % 2 ? C.sand : C.sand2) : d < -0.16 ? C.lagoon2 : C.lagoon;
        else if (y < 7) c = y % 2 ? C.sand : C.sand2;
        else {
          const depth = h - 1 - y;
          c = depth === 0
            ? (d < 0.14 ? C.beach : h > 36 ? C.paleRock : h > 29 ? C.jungle : h > 22 ? C.grass2 : C.grass)
            : depth < 3 ? (h > 28 ? C.rock : C.dirt) : (hash(x, y, z) > 0.5 ? C.rock : C.dirt);
        }
        set(x, y, z, c);
      }
    }
  }

  /* Sommet et rivière : de l'Orohena jusqu'à la côte, en suivant la pente */
  let peak = { x: 0, z: 0, h: 0 };
  for (let z = 0; z < NZ; z++) for (let x = 0; x < NX; x++) if (gAt(x, z) > peak.h) peak = { x, z, h: gAt(x, z) };
  {
    let { x, z } = peak;
    const seen = new Set();
    for (let step = 0; step < 260; step++) {
      seen.add(gi(x, z));
      if (dAt(x, z) < 0.16 || gAt(x, z) <= LAND + 1) break;
      set(x, gAt(x, z) - 1, z, step % 7 === 3 ? C.foam : C.falls);
      let best = null;
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
        const nx = x + dx; const nz = z + dz;
        if (nx < 0 || nz < 0 || nx >= NX || nz >= NZ || seen.has(gi(nx, nz))) continue;
        const score = gAt(nx, nz) + hash(nx, 8, nz) * 0.6;
        if (!best || score < best.score) best = { x: nx, z: nz, score };
      }
      if (!best) break;
      ({ x, z } = best);
    }
    set(x, gAt(x, z) - 1, z, C.foam);
  }

  /* Nœuds du réseau : un mât blanc à la tête rouge sur chaque lieu */
  const nodes = Object.values(places).map((p) => {
    const [gx, gz] = toGrid(p.x, p.n);
    const base = gAt(gx, gz);
    box(gx, base, gz, gx + 1, base + 6, gz + 1, C.white);
    set(gx, base + 6, gz, C.red);
    return { x: gx + 0.5, y: base + 7.5, z: gz + 0.5 };
  });
  const nearNode = (x, z) => nodes.some((n) => Math.abs(n.x - x) < 4 && Math.abs(n.z - z) < 4);

  /* Palmiers sur les plages, arbres de jungle à l'intérieur */
  function palm(x, y, z, h, dx, dz) {
    let tx = x; let tz = z;
    for (let i = 0; i < h; i++) {
      const t = i / h;
      tx = Math.round(x + dx * t * t); tz = Math.round(z + dz * t * t);
      set(tx, y + i, tz, i % 3 === 0 ? C.trunk2 : C.trunk);
    }
    const cy = y + h;
    set(tx, cy, tz, C.frond2); set(tx + 1, cy - 1, tz, C.coco); set(tx, cy - 1, tz + 1, C.coco); set(tx - 1, cy - 1, tz, C.coco);
    for (let a = 0; a < 8; a++) {
      const ang = (a * Math.PI) / 4 + 0.3;
      for (let i = 1; i <= 6; i++) {
        const fx = Math.round(tx + Math.cos(ang) * i); const fz = Math.round(tz + Math.sin(ang) * i);
        const fy = cy + (i < 3 ? 1 : 0) - Math.floor((i * i) / 13);
        set(fx, fy, fz, i % 2 ? C.frond : C.frond2);
        if (i >= 2 && i <= 4) {
          set(Math.round(fx - Math.sin(ang)), fy, Math.round(fz + Math.cos(ang)), C.frond2);
          set(Math.round(fx + Math.sin(ang)), fy, Math.round(fz - Math.cos(ang)), C.frond);
        }
      }
    }
  }
  let palms = 0;
  for (let z = 3; z < NZ - 3; z++) {
    for (let x = 3; x < NX - 3; x++) {
      const d = dAt(x, z);
      const h = gAt(x, z);
      if (d <= 0 || h < LAND || nearNode(x, z)) continue;
      if (d > 0.1 && d < 0.3 && h <= LAND + 2 && (x * 7 + z * 13) % 9 === 0 && hash(x, 11, z) > 0.4 && palms < 40) {
        const lx = dAt(x + 2, z) - dAt(x - 2, z); const lz = dAt(x, z + 2) - dAt(x, z - 2);
        const norm = Math.hypot(lx, lz) || 1;
        palm(x, h, z, 7 + Math.floor(hash(x, 12, z) * 4), Math.round((-lx / norm) * 3), Math.round((-lz / norm) * 3));
        palms++;
      } else if (d > 0.45 && h >= LAND + 3 && h <= 30 && (x + z * 3) % 3 === 0 && hash(x, 4, z) > 0.8) {
        const th = 2 + Math.floor(hash(x, 6, z) * 3);
        box(x, h, z, x + 1, h + th, z + 1, C.woodDark);
        for (let dz = -2; dz <= 2; dz++) for (let dy = 0; dy <= 3; dy++) for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dz * dz + (dy - 1) * (dy - 1) <= 5) set(x + dx, h + th + dy - 1, z + dz, hash(x + dx, dy, z + dz) > 0.5 ? C.grass2 : C.jungle);
        }
      }
    }
  }

  let voxels = 0;
  let visible = 0;
  for (let z = 0; z < GZ; z++) for (let y = 0; y < GY; y++) for (let x = 0; x < GX; x++) {
    if (!g.grid[g.at(x, y, z)]) continue;
    voxels++;
    if (!(g.has(x + 1, y, z) && g.has(x, y + 1, z) && g.has(x, y, z + 1))) visible++;
  }

  return { g, nodes, stats: { voxels, visible, peak } };
}

/* ───────── Annexes ───────── */
function shadowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d');
  const grd = x.createRadialGradient(64, 64, 4, 64, 64, 62);
  grd.addColorStop(0, 'rgba(0,0,0,0.35)'); grd.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = grd; x.fillRect(0, 0, 128, 128);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

export function mountTahiti(canvas, { reduced = false, onPin = () => {}, host = canvas.parentElement } = {}) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'default' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  scene.add(new AmbientLight('#ffffff', 1.25));
  const sun = new DirectionalLight('#fff6dc', 2.2);
  sun.position.set(0.25, 0.85, 0.55);
  scene.add(sun);

  const { g, nodes, stats } = buildDiorama();
  const P0 = nodes[0];

  // Pivot : la scène tourne autour de la verticale du mât de Papeete, qui reste fixe à l'écran.
  const pivot = new Group();
  const world = new Group();
  world.position.set(-P0.x, 0, -P0.z);
  pivot.add(world);
  scene.add(pivot);

  // Voxels : on ne garde que ce que la caméra peut voir (faces dessus, +x et +z).
  const cells = [];
  for (let z = 0; z < GZ; z++) {
    for (let y = 0; y < GY; y++) {
      for (let x = 0; x < GX; x++) {
        const v = g.grid[g.at(x, y, z)];
        if (!v || (g.has(x + 1, y, z) && g.has(x, y + 1, z) && g.has(x, y, z + 1))) continue;
        cells.push([x, y, z, v & 0xffffff]);
      }
    }
  }
  const cubes = new InstancedMesh(new BoxGeometry(1, 1, 1), new MeshLambertMaterial(), cells.length);
  const m4 = new Matrix4();
  const col = new Color();
  cells.forEach(([x, y, z, c], i) => {
    m4.makeTranslation(x + 0.5, y + 0.5, z + 0.5);
    cubes.setMatrixAt(i, m4);
    col.set(c).multiplyScalar(0.94 + hash(x, y, z) * 0.12);
    cubes.setColorAt(i, col);
  });
  cubes.instanceMatrix.needsUpdate = true;
  cubes.instanceColor.needsUpdate = true;
  world.add(cubes);

  const shadow = new Mesh(new PlaneGeometry(124, 96), new MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(NX / 2 + 2, -0.4, NZ / 2 - 2);
  world.add(shadow);

  // Réseau : un arc par lien entre deux lieux, avec un paquet qui le parcourt.
  const accent = new Color('#ff8a6b');
  const linkMat = new MeshBasicMaterial({ color: accent });
  const dotMat = new MeshBasicMaterial({ color: accent });
  const ids = Object.keys(places);
  const curves = links.map(([a, b]) => {
    const na = nodes[ids.indexOf(a)]; const nb = nodes[ids.indexOf(b)];
    const span = Math.hypot(na.x - nb.x, na.z - nb.z);
    const mid = new Vector3((na.x + nb.x) / 2, Math.max(na.y, nb.y) + 3 + span * 0.2, (na.z + nb.z) / 2);
    const curve = new CatmullRomCurve3([new Vector3(na.x, na.y, na.z), mid, new Vector3(nb.x, nb.y, nb.z)]);
    world.add(new Mesh(new TubeGeometry(curve, 48, 0.22, 6, false), linkMat));
    return curve;
  });
  const packets = curves.map(() => new Mesh(new SphereGeometry(0.7, 12, 8), dotMat));
  packets.forEach((p) => world.add(p));
  nodes.forEach((n, i) => { const s = new Mesh(new SphereGeometry(i === 0 ? 1.3 : 0.9, 14, 10), dotMat); s.position.set(n.x, n.y, n.z); world.add(s); });

  // Caméra orthographique isométrique.
  const camera = new OrthographicCamera(-60, 60, 40, -40, -500, 500);
  const center = new Vector3(NX / 2 - P0.x, 10, NZ / 2 - P0.z);
  camera.position.copy(center).addScaledVector(new Vector3(1, 0.82, 1).normalize(), 200);
  camera.lookAt(center);

  // Cadrage : on mesure l'emprise écran de la scène à l'échelle 1, puis on la met à l'échelle et on la glisse
  // dans la zone libre : à droite du texte sur grand écran, au-dessus du titre sur téléphone.
  const coastGrid = coast.map(([u, v]) => toGrid(u, v));
  // Emprise de l'île : la côte repoussée de 6 voxels (liseré de lagon, flancs) et le sommet ; rien ne doit toucher le bord du cadre.
  const centre = coastGrid.reduce((c, [x, z]) => [c[0] + x / coastGrid.length, c[1] + z / coastGrid.length], [0, 0]);
  const outline = [...coastGrid.map(([x, z]) => { const dx = x - centre[0]; const dz = z - centre[1]; const n = Math.hypot(dx, dz) || 1; return [x + (dx / n) * 6, 0, z + (dz / n) * 6]; }), [stats.peak.x, stats.peak.h + 16, stats.peak.z]].map(([x, y, z]) => new Vector3(x, y, z));
  function frame(width, height) {
    const aspect = width / height;
    const wide = aspect > 1.15;
    const halfW0 = ((NX + NZ) * 0.7071) / 2;
    const spin = pivot.rotation.y;
    pivot.rotation.y = 0;
    camera.clearViewOffset();
    camera.left = -halfW0; camera.right = halfW0; camera.top = halfW0 / aspect; camera.bottom = -halfW0 / aspect;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    world.updateMatrixWorld(true);
    let x0 = Infinity; let x1 = -Infinity; let y0 = Infinity; let y1 = -Infinity;
    for (const p of outline) {
      const v = world.localToWorld(p.clone()).project(camera);
      const px = (v.x * 0.5 + 0.5) * width; const py = (-v.y * 0.5 + 0.5) * height;
      x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py);
    }
    const bw = x1 - x0; const bh = y1 - y0;
    const h1 = host?.querySelector('h1');
    const h1Top = h1 && h1.getBoundingClientRect().top - canvas.getBoundingClientRect().top;
    let k; let tx; let ty;
    if (wide) {
      const copy = host?.querySelector('.hero__copy');
      const copyRight = copy ? copy.getBoundingClientRect().right - canvas.getBoundingClientRect().left : 0;
      const avail = Math.max(width * 0.42, width - 24 - copyRight - 20);
      k = Math.min(avail / bw, (height - 114) / bh);
      tx = width - 24 - (bw * k) / 2; ty = 80 + (bh * k) / 2;
    } else {
      const room = (h1Top > 120 ? h1Top : height * 0.45) - 72 - 14;
      k = Math.max(0.3, Math.min((width - 8) / bw, room / bh));
      tx = width / 2; ty = 72 + (bh * k) / 2;
    }
    const cx = width / 2; const cy = height / 2;
    const bcx = cx + ((x0 + x1) / 2 - cx) * k; const bcy = cy + ((y0 + y1) / 2 - cy) * k;
    const halfW = halfW0 / k;
    camera.left = -halfW; camera.right = halfW; camera.top = halfW / aspect; camera.bottom = -halfW / aspect;
    camera.setViewOffset(width, height, bcx - tx, bcy - ty, width, height);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    pivot.rotation.y = spin;
  }
  function placePin() {
    const v = new Vector3(0, P0.y, 0).project(camera);
    onPin((v.x * 0.5 + 0.5) * canvas.clientWidth, (-v.y * 0.5 + 0.5) * canvas.clientHeight);
  }
  function resize() {
    const w = canvas.clientWidth; const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    frame(w, h);
    placePin();
    if (!live) renderOnce();
  }

  function recolor() {
    const v = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
    if (v) accent.set(v);
    linkMat.color.copy(accent); dotMat.color.copy(accent);
    shadow.material.opacity = document.documentElement.dataset.theme === 'light' ? 1 : 0;
  }

  let live = false; let raf = 0; let yawTarget = 0; let yaw = 0;
  const clock0 = performance.now();
  function animate(t) {
    curves.forEach((c, i) => c.getPointAt((t * (0.08 + (i % 4) * 0.02) + i * 0.17) % 1, packets[i].position));
  }
  function draw(now) {
    const t = (now - clock0) / 1000;
    yaw += (yawTarget - yaw) * 0.06;
    pivot.rotation.y = Math.sin(t * 0.18) * 0.03 + yaw;
    animate(t);
    renderer.render(scene, camera);
    raf = live ? requestAnimationFrame(draw) : 0;
  }
  function renderOnce() {
    pivot.rotation.y = 0;
    animate(4.5);
    renderer.render(scene, camera);
  }
  function start() { if (reduced || live || document.hidden) return; live = true; raf = requestAnimationFrame(draw); }
  function stop() { live = false; cancelAnimationFrame(raf); raf = 0; }

  recolor();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();
  renderOnce();
  host?.classList.add('is-3d');

  const themeObserver = new MutationObserver(() => { recolor(); if (!live) renderOnce(); });
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  if (!reduced) {
    new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()), { threshold: 0 }).observe(canvas);
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : (canvas.getBoundingClientRect().bottom > 0 && start())));
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      host?.addEventListener('pointermove', (e) => {
        const r = host.getBoundingClientRect();
        yawTarget = ((e.clientX - r.left) / r.width - 0.5) * 0.14;
      });
      host?.addEventListener('pointerleave', () => { yawTarget = 0; });
    }
  }
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); stop(); host?.classList.remove('is-3d'); });
  return { destroy() { stop(); ro.disconnect(); themeObserver.disconnect(); renderer.dispose(); } };
}
