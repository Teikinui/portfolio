// Parametric flight: t increases with the track even when a figure doubles back in x.
// A second, figure-free plan makes reverse flight independent of frame history.
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ease = (u) => { const v = clamp(u, 0, 1); return v * v * (3 - 2 * v); };
const bell = (u) => Math.sin(Math.PI * clamp(u, 0, 1)) ** 2;

// Six deliberate crossings, not a periodic oscillation or an immobile center point.
export function flightAnchor(progress) {
  const keys = [.5, .67, .33, .66, .34, .67, .5];
  const p = clamp(progress, 0, 1) * (keys.length - 1);
  const i = Math.min(keys.length - 2, Math.floor(p));
  return keys[i] + (keys[i + 1] - keys[i]) * ease(p - i);
}

// The horizontal mirror changes direction without turning the underside toward the viewer.
// A full rotation belongs only to a forward loop; a return skips it entirely.
export function planeOrientation({ tangent, direction, inLoop }) {
  const flip = direction < 0 ? -1 : 1;
  if (inLoop && flip === 1) {
    return { flip, pitch: Math.atan2(tangent.y, tangent.x) * 180 / Math.PI, roll: 0 };
  }
  const slope = Math.atan2(tangent.y, Math.abs(tangent.x)) * 180 / Math.PI;
  return {
    flip,
    pitch: clamp(slope * .14, -12, 12),
    roll: clamp(tangent.y / (Math.hypot(tangent.x, tangent.y) || 1) * 4, -4, 4)
  };
}

export function planFlight({ ox, oy, ex, ey, yMin, yMax, viewportWidth = 1440,
  reduced = false, skipFigures = false, loopZones = [], avoidRects = [] }) {
  const span = Math.max(1, ex - ox);
  const departure = Math.min(850, span * .22);
  const landing = Math.min(850, span * .22);
  const band = yMax - yMin;
  const cruiseY = yMin + band * .42;
  const figures = [];
  if (!reduced && !skipFigures) {
    let loops = 0;
    for (const [index, [a, b]] of loopZones.entries()) {
      const start = Math.max(a, ox + departure + 100);
      const end = Math.min(b, ex - landing - 100);
      if (end - start < 600 || loops >= 6) continue;
      if (end - start >= 960 && index < 4) {
        const kind = ['eight', 'hairpin', 'roll', 'spiral'][index];
        figures.push({ kind, from: start + 60, to: start + (kind === 'spiral' ? 410 : 360) });
      }
      if (index === 1 && end - start >= 960 && loops <= 4) {
        figures.push({ kind: 'double-loop', from: end - 550, to: end - 80 });
        loops += 2;
      } else {
        figures.push({ kind: 'loop', from: end - 340, to: end - 120 });
        loops++;
      }
    }
  }
  const P = [];
  const n = Math.max(2, Math.ceil(span / 6));
  for (let i = 0; i <= n; i++) {
    const t = ox + span * i / n;
    const lift = ease((t - ox) / departure);
    const land = ease((ex - t) / landing);
    let y = cruiseY;
    let dx = 0;
    if (!reduced) {
      y += band * (.045 * bell((t - ox - span * .11) / (span * .21))
        - .037 * bell((t - ox - span * .52) / (span * .23)));
      for (const [a, b, top, bottom] of avoidRects) {
        if (cruiseY > top - 42 && cruiseY < bottom + 42) {
          const away = top - 58 < yMin ? bottom + 58 : top - 58;
          y += (away - y) * bell((t - (a - 200)) / (b - a + 400)) * .9;
        }
      }
      for (const f of figures) {
        if (t < f.from || t > f.to) continue;
        const u = (t - f.from) / (f.to - f.from);
        const window = bell(u);
        if (f.kind === 'eight') { dx += 110 * Math.sin(2 * Math.PI * u) * window; y += 56 * Math.sin(4 * Math.PI * u) * window; }
        if (f.kind === 'hairpin') { dx -= 90 * window; y += 65 * window; }
        if (f.kind === 'spiral') { dx += 70 * Math.sin(2 * Math.PI * u) * window; y -= 55 * (1 - Math.cos(2 * Math.PI * u)) * window; }
        if (f.kind === 'roll') y += 8 * window;
        if (f.kind === 'loop' || f.kind === 'double-loop') {
          const v = f.kind === 'double-loop' ? (u * 2) % 1 : u;
          const loopWindow = bell(v);
          const R = f.kind === 'double-loop' ? 40 : 48;
          dx += R * Math.sin(2 * Math.PI * v) * loopWindow;
          y -= R * (1 - Math.cos(2 * Math.PI * v)) * loopWindow;
        }
      }
    }
    y = yMin + (clamp(y, yMin + 5, yMax - 5) - yMin) * lift * land + (oy - yMin) * (1 - lift) + (ey - yMin) * (1 - land);
    P.push({ t, x: t + clamp(dx, -viewportWidth * .08, viewportWidth * .08), y });
  }
  P[0] = { t: ox, x: ox, y: oy };
  P[n] = { t: ex, x: ex, y: ey };
  return { P, figures };
}
