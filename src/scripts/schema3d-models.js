import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Local model coordinates: ground is Y=0, readable details face +Z.
const box = (x, y, z, w, h, d, tone = 'white') => ['box', [w, h, d], [x, y, z], tone];
const round = (type, x, y, z, args, tone, rotation) => [type, args, [x, y, z], tone, rotation];
const led = (x, y, z) => box(x, y, z, .13, .11, .05, 'led');
const rows = (y, n, fn) => Array.from({ length: n }, (_, i) => fn(y + .28 * i, i));
const plinth = box(0, .07, 0, 1.65, .14, 1.25, 'grey');
const laptop = (x = 0, z = 0, s = 1) => [
  box(x, .12 * s, z, 1.25 * s, .16 * s, .92 * s, 'grey'),
  box(x, .59 * s, z - .39 * s, 1.25 * s, .89 * s, .13 * s),
  box(x, .60 * s, z - .31 * s, 1.08 * s, .70 * s, .05 * s, 'teal'),
  box(x, .21 * s, z + .02, .87 * s, .04 * s, .34 * s, 'ink'),
];
const person = (x, z, tone) => [box(x, .43, z, .48, .70, .44, tone), box(x, .98, z, .35, .39, .35, 'sand')];
const rack = (x, w, n, z = 0) => [
  box(x, (.28 * n + .15) / 2, z, w, .28 * n + .15, .95, 'grey'),
  ...rows(.21, n, (y) => box(x, y, z + .48, w * .84, .17, .05, 'ink')),
  ...rows(.21, n, (y) => led(x + w * .27, y, z + .52)),
];
const ct = (x, z, y = .23) => [box(x, y, z, .65, .40, .61, 'teal'),
  ...[-.20, 0, .20].map((dx) => box(x + dx, y, z + .32, .045, .31, .035, 'grey'))];
const torus = (x, y, z, radius, thickness, tone, rotation) => round('torus', x, y, z, [radius, thickness, 8, 24], tone, rotation);
const orb = (x, y, z, r, tone) => round('orb', x, y, z, [r, 1], tone);
const cylinder = (x, y, z, r, h, tone) => round('cylinder', x, y, z, [r, r, h, 24], tone);
const sheet = (x, y, tone = 'white') => box(x, y, 0, 1.24, .085, .87, tone);

const models = {
  desk: () => [...person(-.55, .1, 'teal'), ...laptop(.39, .10, .78)],
  person: () => [plinth, ...person(-.32, .09, 'teal'), ...person(.32, -.21, 'wood')],
  idcard: () => [box(0, .55, 0, 1.68, 1.06, .22), box(-.49, .55, .13, .45, .60, .06, 'teal'),
    orb(-.49, .66, .18, .13, 'white'), box(-.49, .42, .18, .26, .12, .04, 'white'),
    ...rows(.38, 2, (y) => box(.33, y, .13, .62, .08, .045, 'grey'))],
  shield: () => [box(0, .14, 0, 1.55, .28, 1.18), box(0, .39, -.13, 1.19, .23, .79, 'grey'),
    ['shield', [], [0, .95, .19], 'accent'], torus(0, 1.10, .34, .15, .036, 'white'), box(0, .94, .36, .34, .24, .09)],
  tunnel: () => [plinth, torus(0, .63, -.38, .44, .10, 'grey'), torus(0, .63, .01, .44, .10, 'teal'),
    torus(0, .63, .40, .44, .12, 'teal'), box(-.43, .64, .02, .12, .13, .8, 'teal'), box(.43, .64, .02, .12, .13, .8, 'teal')],
  app: () => [plinth, box(0, .62, 0, 1.43, .90, .60), box(0, .62, .31, 1.19, .64, .06, 'teal'),
    box(0, .81, .35, 1, .10, .035), box(-.21, .53, .35, .52, .23, .035, 'grey')],
  host: () => [box(0, .17, 0, 2.45, .34, 1.65, 'grey'), ...[-.70, 0, .70].map((x) => box(x, .17, .84, .49, .10, .04, 'ink'))],
  ct: () => ct(0, 0),
  dockerNas: () => [...rack(0, 1.70, 3), ...[-.37, .37].flatMap((x) => [-.32, .32].flatMap((z) => ct(x, z, 1.19)))],
  console: () => [...laptop(), box(0, .79, -.30, .98, .16, .08, 'accent'),
    ...[-.31, .02, .34].map((x) => box(x, .55, -.29, .20, .17, .08))],
  commits: () => [plinth, box(0, .54, 0, 1.43, .08, .10, 'grey'),
    ...[-.59, 0, .59].map((x) => orb(x, .54, 0, .21, 'teal')), box(-.51, .28, 0, .1, .40, .1, 'grey')],
  pipe: () => [plinth, box(0, .49, 0, 1.5, .15, .17, 'accent'),
    ...[-.53, 0, .53].map((x) => box(x, .54, 0, .31, .44, .45, x === 0 ? 'accent' : 'white'))],
  tasks: () => [sheet(-.15, .19, 'grey'), sheet(0, .36, 'sand'), sheet(.13, .55),
    ...[-.20, .05, .3].map((z) => box(.20, .60, z, .75, .035, .055, 'teal'))],
  racks: () => [-.59, 0, .59].flatMap((x) => rack(x, .50, 3)),
  rack1: () => rack(0, 1.05, 2),
  rack2: () => rack(0, 1.18, 3),
  wall: () => [plinth, ...rows(.30, 3, (y, i) => [-.50, 0, .50].map((x) => box(x + (i % 2 ? .11 : 0), y, 0, .46, .23, .50, 'accent'))).flat()],
  router: () => [box(0, .20, 0, 1.56, .38, 1.04, 'grey'), ...[-.56, .56].map((x) => box(x, .63, -.39, .095, .95, .10, 'teal')),
    ...[-.38, -.12, .14, .40].map((x) => box(x, .21, .54, .16, .13, .04, 'ink')), led(.55, .21, .55)],
  cloud: () => [orb(-.43, .55, 0, .40, 'white'), orb(.02, .72, 0, .53, 'white'), orb(.48, .50, .04, .36, 'white'), box(0, .32, 0, 1.24, .21, .47)],
  probe: () => [plinth, box(0, .54, 0, .63, .83, .57, 'grey'), box(0, .70, .31, .40, .33, .09, 'teal'), led(.18, .35, .31),
    torus(0, 1.08, .02, .31, .039, 'teal', [1.12, .5, 0])],
  key: () => [torus(-.36, .57, 0, .29, .081, 'teal'), box(.29, .57, 0, .81, .13, .15, 'teal'),
    box(.48, .44, 0, .10, .23, .15, 'teal'), box(.67, .46, 0, .11, .16, .15, 'teal')],
  cube: () => [plinth, box(0, .68, 0, 1.08, 1.08, .99, 'accent'), ...[-.23, .23].flatMap((x) => [.46, .90].map((y) => box(x, y, .51, .34, .34, .055)))],
  laptops: () => [...laptop(-.42, .27, .73), ...laptop(.38, -.36, .73), box(-.42, .99, -.02, .38, .25, .31, 'led')],
  nas: () => [box(0, .52, 0, 1.63, 1.04, 1.04, 'grey'), ...[-.53, -.18, .18, .53].flatMap((x) => [box(x, .50, .53, .27, .81, .07, 'ink'), led(x, .20, .59)])],
  playbook: () => [plinth, box(0, .95, -.04, 1.13, 1.65, .27), box(0, 1.68, .11, .81, .21, .11, 'accent'),
    ...rows(.46, 4, (y) => [box(-.34, y, .12, .19, .14, .055, 'accent'), box(.13, y, .12, .55, .07, .05, 'grey')]).flat()],
  debian: () => [box(0, .14, 0, 1.55, .28, 1.22, 'grey'), ...['teal', 'wood', 'green', 'white'].flatMap((tone, i) => {
    const y = .52 + .38 * i;
    return [box(0, y, 0, 1.41, .32, 1.06, tone), box(-.15, y, .54, .75, .09, .04, 'ink'), box(.48, y, .57, .15, .10, .04, `led${i}`)];
  })],
  notes: () => [sheet(-.16, .22, 'grey'), sheet(-.05, .35, 'sand'), sheet(.10, .50),
    ...[-.22, 0, .22].map((z) => box(.08, .55, z, .72, .03, .048, 'teal'))],
  vault: () => [box(0, .12, 0, 1.40, .24, 1.21, 'grey'), box(0, .87, 0, 1.13, 1.28, 1.06, 'teal'),
    box(0, .88, .54, .85, 1.04, .07, 'accent'), torus(0, .9, .61, .22, .049, 'white'), box(0, .9, .63, .33, .06, .09),
    ...[-1, 1].flatMap((side) => [orb(side * 1.03, .28, .10, .10, 'teal'), orb(side * .79, .29, -.62, .085, 'teal'),
      box(side * .78, .27, .10, .50, .026, .035, 'teal'), box(side * .61, .27, -.62, .35, .026, .035, 'teal')])],
  robot: () => [box(0, .21, 0, 1.19, .38, .85), box(0, .75, 0, 1.27, .71, .86, 'grey'),
    box(0, .77, .44, 1.07, .41, .065, 'ink'), ...[-.27, .27].map((x) => box(x, .78, .49, .19, .18, .06, 'teal')),
    box(0, 1.23, 0, .075, .28, .08, 'grey'), orb(0, 1.40, 0, .11, 'accent')],
  browser: () => [plinth, box(0, .71, 0, 1.70, 1.21, .22), box(0, .70, .13, 1.49, .87, .04, 'ink'),
    ...rows(.45, 3, (y, i) => box(-.11 + .10 * i, y, .16, 1.16 - .1 * i, .16, .038, i === 1 ? 'teal' : 'grey'))],
  react: () => [orb(0, .57, 0, .25, 'accent'), ...[0, 1, 2].map((i) => torus(0, .59, 0, .66, .049, 'accent', [i * .80, .20 + i * .50, .35]))],
  api: () => [box(-.56, .50, 0, .32, .95, .71, 'grey'), box(.56, .50, 0, .32, .95, .71, 'grey'), box(0, 1.06, 0, 1.52, .29, .71, 'teal'),
    ...[-.56, .56].map((x) => led(x, .72, .38))],
  db: () => [cylinder(0, .49, 0, .62, .88, 'teal'), ...rows(.19, 3, (y) => cylinder(0, y, 0, .65, .06, 'grey')), cylinder(0, .96, 0, .64, .085, 'white')],
  barrier: () => [box(-.48, .22, 0, .13, .44, .18, 'grey'), box(.48, .22, 0, .13, .44, .18, 'grey'), box(0, .43, 0, 1.10, .21, .14, 'red'),
    ...[-.34, 0, .34].map((x) => box(x, .43, .079, .12, .19, .035))],
};

function makeGeometry(type, args) {
  if (type === 'box') return new T.BoxGeometry(...args);
  if (type === 'torus') return new T.TorusGeometry(...args);
  if (type === 'orb') return new T.IcosahedronGeometry(...args);
  if (type === 'cylinder') return new T.CylinderGeometry(...args);
  const shield = new T.Shape();
  shield.moveTo(-.33, .34); shield.lineTo(0, .47); shield.lineTo(.33, .34);
  shield.lineTo(.33, -.03); shield.quadraticCurveTo(.29, -.28, 0, -.42);
  shield.quadraticCurveTo(-.29, -.28, -.33, -.03); shield.closePath();
  return new T.ExtrudeGeometry(shield, { depth: .12, bevelEnabled: false, curveSegments: 6 });
}

function mergeParts(parts) {
  const merged = mergeGeometries(parts);
  parts.forEach((g) => g.dispose());
  return merged;
}

export function makeModel(kind, palette, key) {
  const group = new T.Group();
  const batches = new Map(), outlines = [], surfaces = [];
  for (const [type, args, at, tone, rotation] of models[kind]()) {
    const raw = makeGeometry(type, args);
    if (rotation) { raw.rotateX(rotation[0]); raw.rotateY(rotation[1]); raw.rotateZ(rotation[2]); }
    raw.translate(...at);
    if (type === 'box' && Math.min(...args) > .10) outlines.push(new T.EdgesGeometry(raw));
    const geometry = raw.index ? raw.toNonIndexed() : raw;
    if (raw !== geometry) raw.dispose();
    const batch = batches.get(tone) ?? [];
    batch.push(geometry);
    batches.set(tone, batch);
  }
  for (const [tone, parts] of batches) {
    const geometry = mergeParts(parts);
    const material = new T.MeshStandardMaterial({ color: palette[tone] ?? palette.led, roughness: .86 });
    const mesh = new T.Mesh(geometry, material);
    mesh.userData.tone = tone;
    surfaces.push(mesh);
    group.add(mesh);
  }
  if (outlines.length) group.add(new T.LineSegments(mergeParts(outlines), new T.LineBasicMaterial({ color: key ? palette.edgeKey : palette.edge, transparent: true, opacity: .48 })));
  return { group, surfaces };
}
