/**
 * L'atelier : chaque objet de la scène est une seule géométrie, faite de pièces usinées.
 * Chaque pièce connaît sa place, d'où elle arrive et quand. Tout l'assemblage se joue dans
 * le vertex shader : un objet complet coûte un seul appel de dessin.
 */
import * as THREE from 'three';
import type { V3 } from '../world';

/** Motifs de surface, lus par le fragment shader. */
export const PAT = { plain: 0, grain: 1, brushX: 2, brushY: 3, brushZ: 4, print: 5, perf: 6, guilloche: 7, corrugated: 8, rubber: 9 } as const;
export type Surface = {
  /** couleur linéaire */
  c: [number, number, number];
  metal: number;
  rough: number;
  /** lumière émise, 0 → 1 (×4 dans le shader) */
  emit?: number;
  /** 0 : lumière froide, 1 : bleu électrique */
  hue?: number;
  pat?: number;
};

const g3 = (v: number): [number, number, number] => [v * 0.975, v * 0.99, v * 1.03];
/** La bibliothèque de matières. */
export const MAT = {
  anodized: { c: g3(0.026), metal: 0.72, rough: 0.42, pat: PAT.grain },
  black: { c: g3(0.012), metal: 0.1, rough: 0.5, pat: PAT.rubber },
  graphite: { c: g3(0.085), metal: 0.92, rough: 0.4, pat: PAT.grain },
  titanium: { c: [0.36, 0.365, 0.38], metal: 1, rough: 0.35, pat: PAT.grain },
  aluX: { c: g3(0.66), metal: 1, rough: 0.31, pat: PAT.brushX },
  aluY: { c: g3(0.66), metal: 1, rough: 0.31, pat: PAT.brushY },
  aluZ: { c: g3(0.66), metal: 1, rough: 0.31, pat: PAT.brushZ },
  steel: { c: g3(0.5), metal: 1, rough: 0.2, pat: PAT.plain },
  nickel: { c: g3(0.62), metal: 1, rough: 0.24, pat: PAT.guilloche },
  gold: { c: [0.72, 0.5, 0.26], metal: 1, rough: 0.28, pat: PAT.plain },
  board: { c: [0.008, 0.02, 0.042], metal: 0, rough: 0.42, pat: PAT.grain },
  print: { c: [0.008, 0.02, 0.042], metal: 0, rough: 0.42, pat: PAT.print },
  chip: { c: g3(0.016), metal: 0, rough: 0.36, pat: PAT.grain },
  ceramic: { c: [0.76, 0.78, 0.8], metal: 0, rough: 0.36, pat: PAT.grain },
  cable: { c: g3(0.02), metal: 0, rough: 0.55, pat: PAT.rubber },
  cableBlue: { c: [0.004, 0.06, 0.34], metal: 0, rough: 0.45, pat: PAT.rubber },
  perf: { c: g3(0.05), metal: 0.8, rough: 0.42, pat: PAT.perf },
  corrugated: { c: g3(0.1), metal: 0.85, rough: 0.44, pat: PAT.corrugated },
  blue: { c: [0.0, 0.1, 0.62], metal: 0.25, rough: 0.36, pat: PAT.grain },
  ice: { c: g3(0.6), metal: 0, rough: 0.4, emit: 0.55, hue: 0.08 },
  iceSoft: { c: g3(0.6), metal: 0, rough: 0.4, emit: 0.3, hue: 0.12 },
  signal: { c: [0, 0.1, 0.6], metal: 0, rough: 0.4, emit: 0.7, hue: 0.9 },
} satisfies Record<string, Surface>;
export type MatName = keyof typeof MAT;

export type Part = {
  /** centre de rotation, déduit de la géométrie s'il n'est pas donné */
  pivot?: V3;
  /** ordre d'arrivée, 0 → 1 */
  delay?: number;
  /** décalage de départ */
  from?: V3;
  /** rotation de départ (axe × angle) */
  turn?: V3;
  /** taille de départ */
  grow?: number;
  /** deuxième mouvement (ouverture, extraction) et son ordre */
  open?: V3;
  openDelay?: number;
};

const tmp = new THREE.Vector3(), nrm = new THREE.Vector3(), quat = new THREE.Quaternion(), eul = new THREE.Euler();
const cache = new Map<string, THREE.BufferGeometry>();
const cached = (key: string, make: () => THREE.BufferGeometry) => { let g = cache.get(key); if (!g) cache.set(key, (g = make())); return g; };

/** Boîte chanfreinée, 24 sommets : le chanfrein a une largeur réelle, quelle que soit la taille. */
const BOX = (() => {
  const corner: number[] = [], inset: number[] = [], normal: number[] = [], index: number[] = [], signs = [-1, 1], id = new Map<string, number>();
  for (let a = 0; a < 3; a++) for (const s of signs) for (const u of signs) for (const w of signs) {
    const c = [0, 0, 0]; c[a] = s; c[(a + 1) % 3] = u; c[(a + 2) % 3] = w;
    id.set(`${a}|${c}`, corner.length / 3); corner.push(...c);
    for (let k = 0; k < 3; k++) { inset.push(k === a ? 1 : 0); normal.push(k === a ? s : 0); }
  }
  const at = (a: number, c: number[]) => id.get(`${a}|${c}`)!;
  const P = (i: number) => new THREE.Vector3(...([0, 1, 2].map((k) => corner[i * 3 + k] * (0.5 - (1 - inset[i * 3 + k]) * 0.1)) as V3));
  const tri = (i: number, j: number, k: number) => {
    const p = P(i), q = P(j), r = P(k), n = q.clone().sub(p).cross(r.clone().sub(p));
    if (n.dot(p.add(q).add(r)) >= 0) index.push(i, j, k); else index.push(i, k, j);
  };
  for (let a = 0; a < 3; a++) for (const s of signs) {
    const f = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, w]) => { const c = [0, 0, 0]; c[a] = s; c[(a + 1) % 3] = u; c[(a + 2) % 3] = w; return at(a, c); });
    tri(f[0], f[1], f[2]); tri(f[0], f[2], f[3]);
  }
  for (let e = 0; e < 3; e++) for (const u of signs) for (const w of signs) {
    const a = (e + 1) % 3, b = (e + 2) % 3, c0 = [0, 0, 0], c1 = [0, 0, 0];
    c0[e] = -1; c1[e] = 1; c0[a] = c1[a] = u; c0[b] = c1[b] = w;
    tri(at(a, c0), at(a, c1), at(b, c1)); tri(at(a, c0), at(b, c1), at(b, c0));
  }
  for (const x of signs) for (const y of signs) for (const z of signs) tri(at(0, [x, y, z]), at(1, [x, y, z]), at(2, [x, y, z]));
  return { corner, inset, normal, index };
})();

export class Sculpt {
  pos: number[] = []; nor: number[] = []; uv: number[] = []; col: number[] = []; surf: number[] = []; pid: number[] = []; idx: number[] = [];
  parts: number[][] = [];
  private part = -1;
  private lo = [0, 0, 0]; private hi = [0, 0, 0]; private auto = false;
  private stack: THREE.Matrix4[] = [new THREE.Matrix4()];
  private get m() { return this.stack[this.stack.length - 1]; }

  /** Repère local : translation, rotation, échelle. */
  at(p: V3, r: V3 | null, fn: () => void, s = 1) {
    const m = new THREE.Matrix4().compose(new THREE.Vector3(...p), r ? quat.setFromEuler(eul.set(...r)) : quat.identity(), tmp.set(s, s, s));
    this.stack.push(this.m.clone().multiply(m)); fn(); this.stack.pop();
    return this;
  }
  /** Ouvre une pièce : tout ce qui est dessiné dans `fn` bouge d'un bloc. */
  piece(o: Part, fn: () => void) {
    const keep = [this.part, this.lo, this.hi, this.auto] as const;
    const dir = (v?: V3) => (v ? tmp.set(...v).transformDirection(this.m).multiplyScalar(Math.hypot(...v) * this.m.getMaxScaleOnAxis()).toArray() : [0, 0, 0]);
    const turn = o.turn ? tmp.set(...o.turn).applyQuaternion(quat.setFromRotationMatrix(this.m)).toArray() : [0, 0, 0];
    this.part = this.parts.length; this.lo = [1e9, 1e9, 1e9]; this.hi = [-1e9, -1e9, -1e9]; this.auto = !o.pivot;
    const pivot = o.pivot ? tmp.set(...o.pivot).applyMatrix4(this.m).toArray() : [0, 0, 0];
    this.parts.push([...pivot, o.delay ?? 0, ...dir(o.from), o.grow ?? 1, ...turn, 0, ...dir(o.open), o.openDelay ?? 0]);
    fn();
    if (this.auto) for (let k = 0; k < 3; k++) this.parts[this.part][k] = (this.lo[k] + this.hi[k]) / 2;
    [this.part, this.lo, this.hi, this.auto] = keep as unknown as [number, number[], number[], boolean];
    return this;
  }
  private vert(x: number, y: number, z: number, nx: number, ny: number, nz: number, u: number, v: number, s: Surface) {
    if (this.part < 0) { this.parts.push([0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0]); this.part = this.parts.length - 1; }
    tmp.set(x, y, z).applyMatrix4(this.m);
    this.pos.push(tmp.x, tmp.y, tmp.z);
    if (this.auto) { const a = [tmp.x, tmp.y, tmp.z]; for (let k = 0; k < 3; k++) { this.lo[k] = Math.min(this.lo[k], a[k]); this.hi[k] = Math.max(this.hi[k], a[k]); } }
    nrm.set(nx, ny, nz).transformDirection(this.m);
    this.nor.push(Math.round(nrm.x * 127), Math.round(nrm.y * 127), Math.round(nrm.z * 127), 0);
    this.uv.push(u, v);
    this.col.push(...s.c.map((k) => Math.round(Math.sqrt(Math.min(1, k)) * 255)), s.pat ?? 0);
    this.surf.push(Math.round(s.metal * 255), Math.round(s.rough * 255), Math.round((s.emit ?? 0) * 255), Math.round((s.hue ?? 0) * 255));
    this.pid.push(this.part);
  }
  box(x: number, y: number, z: number, sx: number, sy: number, sz: number, s: Surface, o: { bevel?: number; rot?: V3; uv?: [number, number, number, number] } = {}) {
    if (o.rot) { const { rot, ...rest } = o; return this.at([x, y, z], rot, () => this.box(0, 0, 0, sx, sy, sz, s, rest)); }
    const plain = o.bevel === 0;
    const h = [sx / 2, sy / 2, sz / 2], b = Math.min(o.bevel ?? 0.03, Math.min(...h) * 0.6), base = this.pos.length / 3;
    for (let i = 0; i < 24; i++) {
      const c = [0, 1, 2].map((k) => BOX.corner[i * 3 + k] * (h[k] - (1 - BOX.inset[i * 3 + k]) * b)), n = BOX.normal.slice(i * 3, i * 3 + 3);
      let u = 0, v = 0;
      if (o.uv) {
        const [u0, v0, u1, v1] = o.uv, a = n[1] !== 0 ? [0, 2] : n[2] !== 0 ? [0, 1] : [2, 1];
        u = u0 + (u1 - u0) * (c[a[0]] / h[a[0]] / 2 + 0.5); v = v0 + (v1 - v0) * (c[a[1]] / h[a[1]] / 2 + 0.5);
      }
      this.vert(x + c[0], y + c[1], z + c[2], n[0], n[1], n[2], u, v, s);
    }
    for (let i = 0; i < (plain ? 36 : BOX.index.length); i++) this.idx.push(base + BOX.index[i]);
    return this;
  }
  /** Ajoute une géométrie three.js existante. */
  add(g: THREE.BufferGeometry, s: Surface | ((n: THREE.Vector3) => Surface), uv = false) {
    const p = g.attributes.position, n = g.attributes.normal, t = g.attributes.uv, base = this.pos.length / 3, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      const mat = typeof s === 'function' ? s(v.fromBufferAttribute(n, i)) : s;
      this.vert(p.getX(i), p.getY(i), p.getZ(i), n.getX(i), n.getY(i), n.getZ(i), uv && t ? t.getX(i) : 0, uv && t ? t.getY(i) : 0, mat);
    }
    if (g.index) for (let i = 0; i < g.index.count; i++) this.idx.push(base + g.index.getX(i));
    else for (let i = 0; i < p.count; i++) this.idx.push(base + i);
    return this;
  }
  /** Cylindre chanfreiné, axe Y. */
  cyl(x: number, y: number, z: number, r: number, h: number, s: Surface, o: { seg?: number; bevel?: number; rot?: V3; r2?: number; cap?: Surface } = {}) {
    const seg = o.seg ?? 20, b = Math.min(o.bevel ?? 0.03, r * 0.45, h * 0.45), r2 = o.r2 ?? r;
    const g = cached(`c${[r, r2, h, seg, b].map((v) => v.toFixed(4))}`, () => {
      const pts = [[0, -h / 2], [r - b, -h / 2], [r - b, -h / 2], [r, -h / 2 + b], [r, -h / 2 + b], [r2, h / 2 - b], [r2, h / 2 - b], [r2 - b, h / 2], [r2 - b, h / 2], [0, h / 2]];
      // Chaque segment a ses propres sommets : les arêtes restent vives
      const pos: number[] = [], nor: number[] = [], idx: number[] = [];
      for (let k = 0; k < pts.length; k += 2) {
        const [[ra, ya], [rb, yb]] = [pts[k], pts[k + 1]], nx = yb - ya, ny = ra - rb, l = Math.hypot(nx, ny) || 1, o0 = pos.length / 3;
        for (let i = 0; i <= seg; i++) { const a = (i / seg) * Math.PI * 2, c = Math.cos(a), q = Math.sin(a); pos.push(ra * c, ya, ra * q, rb * c, yb, rb * q); for (let j = 0; j < 2; j++) nor.push((nx / l) * c, ny / l, (nx / l) * q); }
        for (let i = 0; i < seg; i++) { const q = o0 + i * 2; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); }
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setIndex(idx);
      return geo;
    });
    return this.at([x, y, z], o.rot ?? null, () => this.add(g, o.cap ? (n) => (Math.abs(n.y) > 0.9 ? o.cap! : s) : s));
  }
  sphere(x: number, y: number, z: number, r: number, s: Surface, seg = 32) {
    return this.at([x, y, z], null, () => this.add(cached(`s${r}|${seg}`, () => new THREE.SphereGeometry(r, seg, Math.round(seg * 0.6))), s));
  }
  /** Rotation qui couche l'axe Y d'une pièce le long d'une direction. */
  static aim(d: V3): V3 {
    const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...d).normalize()));
    return [e.x, e.y, e.z];
  }
  /** Face ronde tournée vers +Z, avec son impression (repère de l'image : y vers le bas). */
  disc(x: number, y: number, z: number, r: number, s: Surface, seg = 64) {
    const base = this.pos.length / 3;
    this.vert(x, y, z, 0, 0, 1, 0.5, 0.5, s);
    for (let i = 0; i <= seg; i++) { const a = (i / seg) * Math.PI * 2, c = Math.cos(a), t = Math.sin(a); this.vert(x + c * r, y + t * r, z, 0, 0, 1, 0.5 + c / 2, 0.5 - t / 2, s); }
    for (let i = 0; i < seg; i++) this.idx.push(base, base + 1 + i, base + 2 + i);
    return this;
  }
  /** Anneau à section rectangulaire, axe Y, sur un arc. */
  ring(x: number, y: number, z: number, r0: number, r1: number, h: number, s: Surface, o: { seg?: number; from?: number; to?: number; rot?: V3; bevel?: number; inner?: Surface } = {}) {
    const seg = o.seg ?? 48, from = o.from ?? 0, to = o.to ?? Math.PI * 2, b = Math.min(o.bevel ?? 0.03, (r1 - r0) * 0.3, h * 0.3);
    const g = cached(`r${[r0, r1, h, seg, from, to, b].map((v) => v.toFixed(4))}`, () => {
      const q = [[r0 + b, -h / 2], [r1 - b, -h / 2], [r1, -h / 2 + b], [r1, h / 2 - b], [r1 - b, h / 2], [r0 + b, h / 2], [r0, h / 2 - b], [r0, -h / 2 + b]];
      const pos: number[] = [], nor: number[] = [], idx: number[] = [];
      for (let k = 0; k < 8; k++) {
        const [ra, ya] = q[k], [rb, yb] = q[(k + 1) % 8], nx = yb - ya, ny = ra - rb, l = Math.hypot(nx, ny) || 1, o0 = pos.length / 3;
        for (let i = 0; i <= seg; i++) { const a = from + (to - from) * (i / seg), c = Math.cos(a), t = Math.sin(a); pos.push(ra * c, ya, ra * t, rb * c, yb, rb * t); for (let j = 0; j < 2; j++) nor.push((nx / l) * c, ny / l, (nx / l) * t); }
        for (let i = 0; i < seg; i++) { const p = o0 + i * 2; idx.push(p, p + 1, p + 2, p + 1, p + 3, p + 2); }
      }
      if (to - from < Math.PI * 2 - 1e-3) for (const [a, sgn] of [[from, -1], [to, 1]]) {
        const o0 = pos.length / 3, c = Math.cos(a), t = Math.sin(a);
        for (const [r, yy] of q) { pos.push(r * c, yy, r * t); nor.push(-t * sgn, 0, c * sgn); }
        for (let k = 1; k < 7; k++) if (sgn < 0) idx.push(o0, o0 + k, o0 + k + 1); else idx.push(o0, o0 + k + 1, o0 + k);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setIndex(idx);
      return geo;
    });
    return this.at([x, y, z], o.rot ?? null, () => this.add(g, s));
  }
  /** Câble : section ronde le long d'une courbe lisse. */
  tube(pts: V3[], r: number, s: Surface, o: { seg?: number; sides?: number; tension?: number } = {}) {
    const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', o.tension ?? 0.4);
    return this.add(new THREE.TubeGeometry(c, o.seg ?? pts.length * 6, r, o.sides ?? 7, false), s);
  }
  /** Profil plan extrudé et chanfreiné, dans le plan XY. */
  extrude(outer: number[][], holes: number[][][], depth: number, s: Surface | ((n: THREE.Vector3) => Surface), o: { bevel?: number; z?: number; curve?: number; grow?: number } = {}) {
    const v = (r: number[][]) => r.map(([x, y]) => new THREE.Vector2(x, y));
    const shape = new THREE.Shape(v(outer)); shape.holes = holes.map((h) => new THREE.Path(v(h)));
    const b = o.bevel ?? 0.03;
    const g = new THREE.ExtrudeGeometry(shape, { depth: Math.max(0.001, depth - b * 2), bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelOffset: (o.grow ?? 0) - b, bevelSegments: 1, curveSegments: o.curve ?? 8, steps: 1 });
    g.translate(0, 0, (o.z ?? 0) - depth / 2 + b);
    this.add(g, s); g.dispose();
    return this;
  }
  /** Plaque aux coins arrondis, avec trous ronds, couchée dans le plan XZ. */
  plate(x: number, y: number, z: number, w: number, d: number, h: number, r: number, s: Surface | ((n: THREE.Vector3) => Surface), o: { holes?: [number, number, number][]; windows?: [number, number, number, number, number][]; bevel?: number; rot?: V3 } = {}) {
    const round = (cx: number, cz: number, ww: number, dd: number, rr: number) => {
      const p: number[][] = [], n = 5;
      for (const [sx, sz, a0] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let i = 0; i <= n; i++) { const a = ((a0 + i / n) * Math.PI) / 2; p.push([cx + sx * (ww / 2 - rr) + Math.cos(a) * rr, cz + sz * (dd / 2 - rr) + Math.sin(a) * rr]); }
      return p;
    };
    const holes = [
      ...(o.holes ?? []).map(([hx, hz, hr]) => Array.from({ length: 14 }, (_, i) => [hx + Math.cos((i / 14) * Math.PI * 2) * hr, hz + Math.sin((i / 14) * Math.PI * 2) * hr])),
      ...(o.windows ?? []).map(([wx, wz, ww, wd, wr]) => round(wx, wz, ww, wd, wr)),
    ];
    return this.at([x, y, z], o.rot ?? null, () => this.at([0, 0, 0], [-Math.PI / 2, 0, 0], () => this.extrude(round(0, 0, w, d, r), holes, h, s, { bevel: o.bevel ?? 0.03 })));
  }
  /** Vis à six pans creux. */
  screw(x: number, y: number, z: number, r = 0.12, rot: V3 | null = null) {
    return this.at([x, y, z], rot, () => { this.cyl(0, 0, 0, r, r * 0.9, MAT.steel, { seg: 12, bevel: r * 0.25 }); this.cyl(0, r * 0.36, 0, r * 0.48, r * 0.24, MAT.black, { seg: 6, bevel: 0 }); });
  }

  /** Données brutes, transférables depuis un worker. */
  data(): SculptData {
    const h = Math.max(1, Math.ceil(this.parts.length / 64)), parts = new Float32Array(256 * h * 4);
    this.parts.forEach((p, i) => parts.set(p, i * 16));
    return {
      position: new Float32Array(this.pos), normal: new Int8Array(this.nor), uv: new Float32Array(this.uv), col: new Uint8Array(this.col), surf: new Uint8Array(this.surf), part: new Uint16Array(this.pid),
      index: this.pos.length / 3 > 65535 ? new Uint32Array(this.idx) : new Uint16Array(this.idx), parts, rows: h,
    };
  }
}
export type SculptData = { position: Float32Array; normal: Int8Array; uv: Float32Array; col: Uint8Array; surf: Uint8Array; part: Uint16Array; index: Uint16Array | Uint32Array; parts: Float32Array; rows: number };
export const buffersOf = (d: SculptData) => [d.position, d.normal, d.uv, d.col, d.surf, d.part, d.index, d.parts].map((a) => a.buffer as ArrayBuffer);

export function hydrate(d: SculptData) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(d.position, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(d.normal, 4, true));
  g.setAttribute('uv', new THREE.BufferAttribute(d.uv, 2));
  g.setAttribute('aCol', new THREE.BufferAttribute(d.col, 4, true));
  g.setAttribute('aSurf', new THREE.BufferAttribute(d.surf, 4, true));
  g.setAttribute('aPart', new THREE.BufferAttribute(d.part, 1));
  g.setIndex(new THREE.BufferAttribute(d.index, 1));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), Infinity);
  const parts = new THREE.DataTexture(d.parts, 256, d.rows, THREE.RGBAFormat, THREE.FloatType);
  parts.needsUpdate = true;
  return { geometry: g, parts, triangles: d.index.length / 3 };
}
