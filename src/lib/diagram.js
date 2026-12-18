// Schémas d'architecture : géométrie pure, sans DOM, partagée par le rendu Astro et les tests.
// Un schéma a deux dispositions : `h` (large, bureau) et `v` (étroite, téléphone).
// Les nœuds sont des tuiles d'icône ; les liens suivent des segments horizontaux et verticaux
// (coudes arrondis), parfois à 45°, et passent sous les tuiles.

export const TILE = 44;
const HALF = TILE / 2;
const RADIUS = 16;
const round = (n) => Math.round(n * 10) / 10;
const fmt = ([x, y]) => `${round(x)} ${round(y)}`;
const dist = ([ax, ay], [bx, by]) => Math.hypot(bx - ax, by - ay);

/* ───────── Tracé entre deux points ───────── */
// bend : 'hvh' (horizontal, vertical au milieu, horizontal), 'vhv', 'hv', 'vh',
// ou à 45° : 'end' (droit puis diagonale), 'start', 'mid'.
export function route(a, b, bend = 'hvh') {
  const [x1, y1] = a, [x2, y2] = b;
  const dx = x2 - x1, dy = y2 - y1, ax = Math.abs(dx), ay = Math.abs(dy);
  if (ax < 0.01 || ay < 0.01) return [b];
  if (bend === 'hv') return [[x2, y1], b];
  if (bend === 'vh') return [[x1, y2], b];
  if (bend === 'hvh') { const mx = x1 + dx / 2; return [[mx, y1], [mx, y2], b]; }
  if (bend === 'vhv') { const my = y1 + dy / 2; return [[x1, my], [x2, my], b]; }
  if (Math.abs(ax - ay) < 0.01) return [b];
  const sx = Math.sign(dx), sy = Math.sign(dy), d = Math.min(ax, ay);
  const straight = ax > ay ? [sx * (ax - d), 0] : [0, sy * (ay - d)];
  if (bend === 'start') return [[x1 + sx * d, y1 + sy * d], b];
  if (bend === 'mid') {
    const p = [x1 + straight[0] / 2, y1 + straight[1] / 2];
    return [p, [p[0] + sx * d, p[1] + sy * d], b];
  }
  return [[x1 + straight[0], y1 + straight[1]], b];
}

/* ───────── Polyligne → chemin aux coudes arrondis ───────── */
function quadLength(a, c, b) {
  let len = 0, prev = a;
  for (let i = 1; i <= 12; i++) {
    const t = i / 12, u = 1 - t;
    const p = [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]];
    len += dist(prev, p);
    prev = p;
  }
  return len;
}

// hard[i] : sommet non arrondi (un nœud). Renvoie le tracé, sa longueur et la position de chaque sommet.
export function roundedPath(points, hard = [], radius = RADIUS) {
  let d = `M${fmt(points[0])}`, len = 0, cur = points[0];
  const at = [0];
  for (let i = 1; i < points.length; i++) {
    const p = points[i], prev = points[i - 1], next = points[i + 1];
    if (!next || hard[i]) {
      d += ` L${fmt(p)}`; len += dist(cur, p); at.push(len); cur = p;
      continue;
    }
    const u = [(p[0] - prev[0]) / dist(prev, p), (p[1] - prev[1]) / dist(prev, p)];
    const w = [(next[0] - p[0]) / dist(p, next), (next[1] - p[1]) / dist(p, next)];
    const turn = Math.acos(Math.max(-1, Math.min(1, u[0] * w[0] + u[1] * w[1])));
    if (turn < 1e-3) { d += ` L${fmt(p)}`; len += dist(cur, p); at.push(len); cur = p; continue; }
    const c = Math.min(radius * Math.tan(turn / 2), dist(prev, p) / 2, dist(p, next) / 2);
    const s = [p[0] - u[0] * c, p[1] - u[1] * c], e = [p[0] + w[0] * c, p[1] + w[1] * c];
    d += ` L${fmt(s)} Q${fmt(p)} ${fmt(e)}`;
    len += dist(cur, s);
    const q = quadLength(s, p, e);
    at.push(len + q / 2);
    len += q;
    cur = e;
  }
  return { d, length: len, at };
}

/* ───────── Propagation : le tracé part des nœuds d'origine et se répand de lien en lien ───────── */
// Chaque lien avance à la même vitesse ; un lien qui part d'un nœud attend que le tracé l'atteigne.
export function propagate(lines) {
  const times = {};
  const inner = new Set(lines.flatMap((l) => l.stops.slice(1).map((s) => s.id)));
  lines.forEach((l) => { const s = l.stops[0]?.id; if (s && !inner.has(s)) times[s] = 0; });
  if (!Object.keys(times).length && lines[0]?.stops[0]) times[lines[0].stops[0].id] = 0;
  for (let guard = 0, changed = true; changed && guard < 60; guard++) {
    changed = false;
    for (const l of lines) {
      const t0 = times[l.stops[0]?.id];
      if (t0 === undefined) continue;
      for (const s of l.stops) {
        const t = t0 + s.at * l.full;
        if (times[s.id] === undefined || t < times[s.id] - 0.01) { times[s.id] = t; changed = true; }
      }
    }
  }
  const starts = lines.map((l) => times[l.stops[0]?.id] ?? 0);
  const total = Math.max(...lines.map((l, i) => starts[i] + l.full)) || 1;
  const k = (v) => Math.round((v / total) * 1000) / 1000;
  return {
    lines: lines.map((l, i) => ({ t0: k(starts[i]), t1: k(starts[i] + l.full), start: starts[i] })),
    node: (id) => k(times[id] ?? 0),
    at: k,
  };
}

/* ───────── Étiquettes ───────── */
export function labelBox(x, y, anchor = 's', reach = HALF) {
  const o = reach + 9, k = o * 0.72;
  const table = {
    n: [x, y - o, 'middle', 'bottom'],
    s: [x, y + o, 'middle', 'top'],
    e: [x + o, y, 'start', 'center'],
    w: [x - o, y, 'end', 'center'],
    ne: [x + k, y - k, 'start', 'bottom'],
    nw: [x - k, y - k, 'end', 'bottom'],
    se: [x + k, y + k, 'start', 'top'],
    sw: [x - k, y + k, 'end', 'top'],
  };
  const [lx, ly, ta, va] = table[anchor] ?? table.s;
  return { x: round(lx), y: round(ly), anchor: ta, valign: va };
}

const splitLabel = (label) => (Array.isArray(label) ? label : String(label).split('|'));
// Une valeur peut dépendre de la disposition : { h: …, v: … }.
const pick = (value, layout) => (value && typeof value === 'object' && !Array.isArray(value) && ('h' in value || 'v' in value) ? (value[layout] ?? value.h) : value);

/* ───────── Rendu d'une spécification ───────── */
// spec : { id, label, h: {w, h}, v: {w, h},
//          nodes: { id: { label, sub, icon, h: [x, y, ancre], v: [x, y, ancre], key, next, tools, button } },
//          lines: [{ id?, kind?, stops: [id | {h: [x, y], v: [x, y]}], bend, verbs, dash }], linesV?,
//          groups?: [{ label, h: [x, y, w, h], v: [x, y, w, h] }], deny?: { h: [x, y, côté], v: [...], t } }
export function renderMap(spec, layout = 'h') {
  const frame = spec[layout] ?? spec.h;
  const nodeAt = (id) => {
    const n = spec.nodes[id];
    if (!n) throw new Error(`${spec.id} : nœud inconnu ${id}`);
    const pos = n[layout] ?? n.h;
    return [pos[0], pos[1]];
  };
  const defaultBend = layout === 'h' ? 'hvh' : 'vhv';
  const served = {};
  const specLines = layout === 'v' && spec.linesV ? spec.linesV : spec.lines;

  const lines = specLines.map((ln, index) => {
    const stops = [], pts = [], hard = [];
    let seg = -1;
    const bends = Array.isArray(ln.bend) ? ln.bend : null;
    ln.stops.forEach((s) => {
      let p, id = null;
      if (typeof s === 'string') { id = s; p = nodeAt(s); }
      else p = [...(s[layout] ?? s.h)];
      if (!pts.length) { pts.push(p); hard.push(Boolean(id)); }
      else {
        if (id) seg += 1;
        const raw = (bends ? bends[Math.max(0, seg)] : ln.bend) ?? defaultBend;
        const bend = typeof raw === 'object' ? (raw[layout] ?? defaultBend) : layout === 'v' ? swapBend(raw, ln.bend === undefined) : raw;
        route(pts.at(-1), p, bend).forEach((q, k, arr) => {
          pts.push(q);
          hard.push(k === arr.length - 1 && Boolean(id));
        });
      }
      if (id) {
        stops.push({ id, index: pts.length - 1 });
        (served[id] ??= new Set()).add(ln.id ?? index);
      }
    });
    const path = roundedPath(pts, hard);
    return {
      id: ln.id ?? `l${index}`,
      kind: ln.kind ?? 'main',
      d: path.d,
      length: round(path.length),
      full: path.length,
      points: pts.map(([x, y]) => [round(x), round(y)]),
      dash: Boolean(ln.dash),
      stops: stops.map(({ id, index: i }) => ({ id, at: round((path.at[i] / path.length) * 1000) / 1000 })),
      verbs: verbsFor(ln, pts, stops, layout, spec),
    };
  });

  // Horaires du tracé : départ et fin de chaque lien, arrivée à chaque nœud et à chaque verbe.
  const clock = propagate(lines);
  lines.forEach((l, i) => {
    l.t0 = clock.lines[i].t0;
    l.t1 = clock.lines[i].t1;
    const at = Object.fromEntries(l.stops.map((s) => [s.id, s.at]));
    l.verbs.forEach((v) => { v.time = clock.at(clock.lines[i].start + ((at[v.from] + at[v.to]) / 2) * l.full); });
  });

  const nodes = Object.entries(spec.nodes).map(([id, n]) => {
    const pos = n[layout] ?? n.h;
    const [x, y] = [pos[0], pos[1]];
    return {
      id, x, y,
      icon: n.icon ?? null,
      key: Boolean(n.key),
      next: Boolean(n.next),
      tools: n.tools ?? [],
      label: splitLabel(pick(n.label, layout)),
      sub: pick(n.sub, layout) ?? null,
      text: labelBox(x, y, pos[2] ?? 's'),
      at: clock.node(id),
      button: Boolean(n.button),
      degree: served[id]?.size ?? 0,
    };
  });

  const groups = (spec.groups ?? []).map((g) => {
    const [x, y, w, h] = g[layout] ?? g.h;
    return { x, y, w, h, label: pick(g.label, layout) };
  });
  const d = spec.deny ? (spec.deny[layout] ?? spec.deny.h) : null;
  const deny = d ? { x: d[0], y: d[1], side: d[2] ?? 'w', t: spec.deny.t } : null;

  return { id: spec.id, layout, viewBox: [0, 0, frame.w, frame.h], lines, nodes, groups, deny };
}

// En disposition étroite, le coude par défaut suit l'axe vertical ; un coude imposé reste tel quel.
function swapBend(bend, isDefault) {
  if (!isDefault) return bend;
  return bend === 'hvh' ? 'vhv' : bend;
}

/* Verbes posés au milieu du plus long morceau droit entre deux nœuds, hors des tuiles. */
function verbsFor(ln, pts, stops, layout, spec) {
  const list = ln.verbs ?? [];
  if (!list.length || (layout === 'v' && spec.verbsV === false)) return [];
  const out = [];
  for (let i = 0; i < stops.length - 1; i++) {
    const raw = list[i];
    if (!raw) continue;
    const verb = typeof raw === 'string' ? { t: raw } : raw;
    const from = stops[i].index, to = stops[i + 1].index;
    let best = null;
    for (let k = from + 1; k <= to; k++) {
      // la longueur utile exclut la moitié des tuiles aux deux bouts du lien
      const a = pts[k - 1], b = pts[k];
      const l = dist(a, b) - (k - 1 === from ? HALF : 0) - (k === to ? HALF : 0);
      if (!best || l > best.l) best = { a, b, l, first: k - 1 === from, last: k === to };
    }
    if (!best || best.l < 1) continue;
    const t = verb.at ?? 0.5;
    const ux = (best.b[0] - best.a[0]) / dist(best.a, best.b), uy = (best.b[1] - best.a[1]) / dist(best.a, best.b);
    const a0 = [best.a[0] + (best.first ? ux * HALF : 0), best.a[1] + (best.first ? uy * HALF : 0)];
    const b0 = [best.b[0] - (best.last ? ux * HALF : 0), best.b[1] - (best.last ? uy * HALF : 0)];
    const mx = a0[0] + (b0[0] - a0[0]) * t, my = a0[1] + (b0[1] - a0[1]) * t;
    const horizontal = Math.abs(best.b[1] - best.a[1]) < 0.01;
    const vertical = Math.abs(best.b[0] - best.a[0]) < 0.01;
    const side = verb[layout] ?? verb.side ?? (horizontal ? 'above' : 'right');
    const gap = 11;
    let x = mx, y = my, anchor = 'middle', valign = 'center';
    if (horizontal) { y = side === 'below' ? my + gap : my - gap; valign = side === 'below' ? 'top' : 'bottom'; }
    else if (vertical) { x = side === 'left' ? mx - gap : mx + gap; anchor = side === 'left' ? 'end' : 'start'; }
    else {
      const up = (best.b[1] - best.a[1]) * (best.b[0] - best.a[0]) < 0;
      const left = side === 'left' || side === 'above';
      x = mx + (left ? -gap * 0.75 : gap * 0.75);
      y = my + (up ? (left ? -gap * 0.75 : gap * 0.75) : (left ? gap * 0.75 : -gap * 0.75));
      anchor = left ? 'end' : 'start';
      valign = up ? (left ? 'bottom' : 'top') : (left ? 'top' : 'bottom');
    }
    out.push({ t: verb.t, x: round(x), y: round(y), anchor, valign, from: stops[i].id, to: stops[i + 1].id });
  }
  return out;
}
