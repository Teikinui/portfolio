import { rng } from './random';
import type { V3 } from '../world';

export type Quat = [number, number, number, number];
export type Block = {
  p: V3;
  s: V3;
  q: Quat;
  /** 0 = noir anodisé, .5 = aluminium, 1 = blanc polaire */
  tone: number;
  /** 0 = éteint, <1 = liseré lumineux, >1 = bloc émissif */
  emis: number;
  /** teinte bleu électrique de la matière */
  blue: number;
  rough: number;
  /** ordre d'arrivée dans la formation, 0 → 1 */
  delay: number;
  /** ne jamais découper ni supprimer */
  keep: boolean;
  /** étage de la vue éclatée (formation attachée à un objet mobile) */
  lift: number;
  /** famille : une pièce d'une famille devient une pièce de la même famille dans la formation suivante */
  tag: number;
};
export type Opts = Partial<Pick<Block, 'tone' | 'emis' | 'blue' | 'rough' | 'delay' | 'keep' | 'q' | 'lift' | 'tag'>>;

export const IDENTITY: Quat = [0, 0, 0, 1];

export function euler(x: number, y: number, z: number): Quat {
  const c1 = Math.cos(x / 2), c2 = Math.cos(y / 2), c3 = Math.cos(z / 2);
  const s1 = Math.sin(x / 2), s2 = Math.sin(y / 2), s3 = Math.sin(z / 2);
  return [s1 * c2 * c3 + c1 * s2 * s3, c1 * s2 * c3 - s1 * c2 * s3, c1 * c2 * s3 + s1 * s2 * c3, c1 * c2 * c3 - s1 * s2 * s3];
}
export function rotate(q: Quat, v: V3): V3 {
  const [x, y, z, w] = q;
  const tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]);
  return [v[0] + w * tx + y * tz - z * ty, v[1] + w * ty + z * tx - x * tz, v[2] + w * tz + x * ty - y * tx];
}
export function multiply(a: Quat, b: Quat): Quat {
  return [
    a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
    a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
    a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
    a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
  ];
}

export type Rect = { x: number; z: number; w: number; d: number };

export class Builder {
  blocks: Block[] = [];
  rand: () => number;
  /** d'où sortent les pièces en surnombre : un port, une fente, jamais « de nulle part » */
  sources: V3[] = [];
  /** densité : 1 sur la qualité haute, moins ailleurs */
  constructor(seed: number, public density = 1) {
    this.rand = rng(seed);
  }
  r(a: number, b: number) {
    return a + (b - a) * this.rand();
  }
  pick<T>(list: readonly T[]): T {
    return list[Math.floor(this.rand() * list.length)];
  }
  /** nombre d'éléments ajusté à la densité */
  n(count: number) {
    return Math.max(1, Math.round(count * this.density));
  }
  box(x: number, y: number, z: number, sx: number, sy: number, sz: number, o: Opts = {}) {
    this.blocks.push({
      p: [x, y, z], s: [sx, sy, sz], q: o.q ?? IDENTITY,
      tone: o.tone ?? 0.3, emis: o.emis ?? 0, blue: o.blue ?? 0, rough: o.rough ?? 0.34,
      delay: o.delay ?? -1, keep: o.keep ?? false, lift: o.lift ?? 0, tag: o.tag ?? 0,
    });
    return this;
  }
  /** Découpe récursive d'un rectangle : le tracé d'un plan d'architecte, ou d'un circuit. */
  partition(rect: Rect, min: number, gap: number, stop = 0.12): Rect[] {
    const out: Rect[] = [];
    const walk = (r: Rect, depth: number) => {
      const canW = r.w > min * 2, canD = r.d > min * 2;
      if ((!canW && !canD) || (depth > 1 && r.w * r.d < min * min * 22 && this.rand() < stop)) {
        out.push({ x: r.x, z: r.z, w: Math.max(0.05, r.w - gap), d: Math.max(0.05, r.d - gap) });
        return;
      }
      const alongW = canW && (!canD || r.w > r.d * this.r(0.75, 1.3));
      const k = this.r(0.32, 0.68);
      if (alongW) {
        const a = Math.max(min, Math.min(r.w - min, r.w * k));
        walk({ ...r, x: r.x - r.w / 2 + a / 2, w: a }, depth + 1);
        walk({ ...r, x: r.x + r.w / 2 - (r.w - a) / 2, w: r.w - a }, depth + 1);
      } else {
        const a = Math.max(min, Math.min(r.d - min, r.d * k));
        walk({ ...r, z: r.z - r.d / 2 + a / 2, d: a }, depth + 1);
        walk({ ...r, z: r.z + r.d / 2 - (r.d - a) / 2, d: r.d - a }, depth + 1);
      }
    };
    walk(rect, 0);
    return out;
  }
  /** Applique une transformation rigide aux blocs ajoutés par `fn`. */
  group(origin: V3, q: Quat, fn: () => void, opts: Opts = {}) {
    const start = this.blocks.length;
    fn();
    for (let i = start; i < this.blocks.length; i++) {
      const b = this.blocks[i];
      const p = rotate(q, b.p);
      b.p = [origin[0] + p[0], origin[1] + p[1], origin[2] + p[2]];
      b.q = multiply(q, b.q);
      Object.assign(b, opts);
    }
  }
  /** Ordonne l'assemblage. */
  order(fn: (b: Block) => number) {
    let lo = Infinity, hi = -Infinity;
    const v = this.blocks.map((b) => {
      const k = fn(b);
      lo = Math.min(lo, k); hi = Math.max(hi, k);
      return k;
    });
    const span = hi - lo || 1;
    this.blocks.forEach((b, i) => {
      if (b.delay < 0) b.delay = Math.min(1, Math.max(0, ((v[i] - lo) / span) * 0.9 + this.rand() * 0.1));
    });
    return this;
  }
}

/** Ramène une formation à exactement `count` blocs, en découpant ou en retirant avec soin. */
export function fit(b: Builder, count: number, mode: 'split' | 'hide'): Block[] {
  let list = b.blocks;
  if (list.length > count) {
    const kept = list.filter((x) => x.keep);
    const free = list.filter((x) => !x.keep);
    const drop = kept.length + free.length - count;
    if (drop > free.length) return kept.slice(0, count);
    // Retire les plus petits volumes : la silhouette reste intacte.
    const order = free.map((x, i) => [x.s[0] * x.s[1] * x.s[2] * (0.6 + b.rand() * 0.8), i] as const).sort((m, n) => m[0] - n[0]);
    const out = new Set(order.slice(0, drop).map((o) => o[1]));
    list = kept.concat(free.filter((_, i) => !out.has(i)));
  }
  if (mode === 'split') {
    let guard = 0;
    while (list.length < count && guard++ < 12) {
      const missing = count - list.length;
      const longest = list
        .map((x, i) => [x.keep ? 0 : Math.max(...x.s), i] as const)
        .filter((o) => o[0] > 0.9)
        .sort((m, n) => n[0] - m[0])
        .slice(0, missing);
      if (!longest.length) break;
      const extra: Block[] = [];
      for (const [, i] of longest) {
        const x = list[i];
        const axis = x.s.indexOf(Math.max(...x.s));
        const L = x.s[axis], cut = 0.5 + (b.rand() - 0.5) * 0.3, gap = Math.min(0.035, L * 0.03);
        const a = L * cut - gap / 2, c = L * (1 - cut) - gap / 2;
        const make = (len: number, off: number): Block => {
          const s = [...x.s] as V3; s[axis] = len;
          const o: V3 = [0, 0, 0]; o[axis] = off;
          const r = rotate(x.q, o);
          return { ...x, s, p: [x.p[0] + r[0], x.p[1] + r[1], x.p[2] + r[2]] };
        };
        list[i] = make(a, -L / 2 + a / 2);
        extra.push(make(c, L / 2 - c / 2));
      }
      list = list.concat(extra);
    }
  }
  const base = list.length;
  const result = list.slice();
  for (let i = base; i < count; i++) {
    const host = list[Math.floor(b.rand() * base)], p = b.sources.length ? b.sources[i % b.sources.length] : host.p;
    result.push({ ...host, p: [...p] as V3, s: [0, 0, 0], emis: 0, keep: false, tag: 0, lift: 0 });
  }
  return result;
}

/** Associe chaque bloc à son successeur le plus « logique » pour que les flux restent lisibles. */
export function match(prev: Block[], next: Block[], seed: number): Block[] {
  const rand = rng(seed);
  const key = (list: Block[], ids: number[]) => {
    const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
    for (const i of ids) for (let a = 0; a < 3; a++) { lo[a] = Math.min(lo[a], list[i].p[a]); hi[a] = Math.max(hi[a], list[i].p[a]); }
    return ids
      .map((i) => {
        const c = [0, 1, 2].map((a) => Math.min(6, Math.floor(((list[i].p[a] - lo[a]) / (hi[a] - lo[a] || 1)) * 7)));
        return [c[0] * 49 + c[1] * 7 + c[2] + rand() * 0.99, i] as const;
      })
      .sort((m, n) => m[0] - n[0])
      .map((o) => o[1]);
  };
  const out = new Array<Block>(next.length), freeA = new Set(prev.keys()), freeB = new Set(next.keys());
  const pair = (a: number[], z: number[]) => {
    const n = Math.min(a.length, z.length), ka = key(prev, a), kz = key(next, z);
    // Répartit les correspondances sur toute la famille, même si les effectifs diffèrent
    for (let i = 0; i < n; i++) { const x = ka[Math.floor((i * a.length) / n)], y = kz[Math.floor((i * z.length) / n)]; out[x] = next[y]; freeA.delete(x); freeB.delete(y); }
  };
  for (const tag of new Set(next.map((b) => b.tag).filter(Boolean))) {
    const a = [...freeA].filter((i) => prev[i].tag === tag), z = [...freeB].filter((i) => next[i].tag === tag);
    if (a.length && z.length) pair(a, z);
  }
  // Les pièces visibles restent visibles : on ne fait naître que ce qui manque
  const size = (b: Block) => b.s[0] * b.s[1] * b.s[2] > 1e-6;
  const [va, vz] = [[...freeA].filter((i) => size(prev[i])), [...freeB].filter((i) => size(next[i]))];
  if (va.length && vz.length) pair(va, vz);
  pair([...freeA], [...freeB]);
  return out;
}
