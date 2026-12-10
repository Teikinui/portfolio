import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planFlight, planeOrientation, flightAnchor } from '../src/scripts/flight-plan.js';

const args = { ox: 300, oy: 400, ex: 20000, ey: 650, yMin: 200, yMax: 700,
  viewportWidth: 1440, loopZones: [[2000, 3000], [6000, 7000], [10000, 11000], [14000, 15000]] };
const flight = planFlight(args);
const { P, figures } = flight;
const pointAt = (t) => {
  const i = P.findIndex((p) => p.t >= t);
  if (i <= 0) return P[Math.max(i, 0)];
  const a = P[i - 1], b = P[i], u = (t - a.t) / (b.t - a.t);
  return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u };
};

test('décollage de l’épingle et atterrissage sur le courriel', () => {
  assert.deepEqual([P[0].x, P[0].y], [args.ox, args.oy]);
  assert.deepEqual([P.at(-1).x, P.at(-1).y], [args.ex, args.ey]);
});
test('200 positions entre 25 % et 75 % de l’écran, hors décollage et atterrissage', () => {
  let min = 1, max = 0;
  for (let i = 0; i < 200; i++) {
    const t = 900 + i * (args.ex - 1800) / 199;
    const p = pointAt(t);
    const screenX = flightAnchor((t - args.ox) / (args.ex - args.ox)) + (p.x - t) / args.viewportWidth;
    assert.ok(screenX >= .25 && screenX <= .75, `x @ ${t} = ${screenX}`);
    min = Math.min(min, screenX); max = Math.max(max, screenX);
    assert.ok(p.y >= args.yMin && p.y <= args.yMax, `y @ ${t}`);
  }
  assert.ok(min < .36 && max > .64, `traverse la scène : ${min}–${max}`);
});
test('4 à 6 loopings répartis, figures variées et disjointes dans les interludes', () => {
  const loops = figures.filter((f) => f.kind === 'loop').length + 2 * figures.filter((f) => f.kind === 'double-loop').length;
  assert.ok(loops >= 4 && loops <= 6, `loopings : ${loops}`);
  for (const kind of ['eight', 'hairpin', 'roll', 'spiral', 'double-loop'])
    assert.ok(figures.some((f) => f.kind === kind), `figure ${kind}`);
  for (const f of figures) assert.ok(args.loopZones.some(([a, b]) => f.from >= a && f.to <= b));
  for (let i = 1; i < figures.length; i++) assert.ok(figures[i].from > figures[i - 1].to);
  assert.ok(new Set(figures.filter((f) => f.kind.includes('loop')).map((f) => args.loopZones.findIndex(([a, b]) => f.from >= a && f.to <= b))).size >= 3);
});
test('trajectoire continue et échantillonnage monotone en progression (même en boucle)', () => {
  for (let i = 1; i < P.length; i++) {
    assert.ok(P[i].t > P[i - 1].t, `t @ ${i}`);
    assert.ok(Math.hypot(P[i].x - P[i - 1].x, P[i].y - P[i - 1].y) < 20, `jump @ ${i}`);
  }
});
test('orientation déterministe : 360 tangentes × 2 sens, toujours à l’endroit hors boucle', () => {
  assert.deepEqual(planFlight(args), flight);
  for (let degree = 0; degree < 360; degree++) for (const direction of [1, -1]) {
    const radians = degree * Math.PI / 180;
    const tangent = { x: Math.cos(radians), y: Math.sin(radians) };
    const pose = planeOrientation({ tangent, direction, inLoop: false });
    assert.deepEqual(pose, planeOrientation({ tangent, direction, inLoop: false }));
    assert.equal(pose.flip, direction);
    assert.ok(Math.abs(pose.pitch) <= 15, `pitch ${degree} / ${direction}`);
    assert.ok(Math.abs(pose.roll) <= 12, `roll ${degree} / ${direction}`);
    // La rotation s'applique après le miroir horizontal : aucun dos vers le bas.
    assert.ok(Math.abs(pose.pitch + pose.roll) <= 90, `upside down ${degree} / ${direction}`);
  }
});
test('trajectoire de retour sans figure, continue et posée', () => {
  const back = planFlight({ ...args, skipFigures: true });
  assert.deepEqual(back.figures, []);
  for (let i = 1; i < back.P.length; i++) {
    assert.ok(back.P[i].x >= back.P[i - 1].x);
    assert.ok(Math.abs(back.P[i].y - back.P[i - 1].y) < 20);
  }
});
test('en remontant une boucle, pas de rotation de boucle ni de piqué', () => {
  const tangent = { x: -1, y: 0.1 };
  const forward = planeOrientation({ tangent, direction: 1, inLoop: true });
  const backward = planeOrientation({ tangent, direction: -1, inLoop: true });
  assert.equal(forward.flip, 1);
  assert.equal(forward.roll, 0);
  assert.ok(Math.abs(forward.pitch) > 90);
  assert.equal(backward.flip, -1);
  assert.ok(Math.abs(backward.pitch) <= 15);
  assert.ok(Math.abs(backward.roll) <= 12);
});
test('reduced motion : voie simple sans figure ni oscillation', () => {
  const r = planFlight({ ...args, reduced: true });
  assert.deepEqual(r.figures, []);
  assert.ok(r.P.every((p, i) => i === 0 || p.x >= r.P[i - 1].x));
});
