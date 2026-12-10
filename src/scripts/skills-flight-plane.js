import * as T from 'three';

// Panneau holographique : nom de l'outil + fait issu de toolFacts (texte de 35 px sur 1024).
export function drawHolo(canvas, name, fact) {
  const g = canvas.getContext('2d'), W = canvas.width, H = canvas.height;
  g.clearRect(0, 0, W, H);
  g.fillStyle = 'rgba(5,20,28,.94)'; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#7fd0da'; g.lineWidth = 6; g.strokeRect(5, 5, W - 10, H - 10);
  g.fillStyle = '#ff9a78'; g.fillRect(5, 5, 14, H - 10);
  g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  g.fillStyle = '#ffb08e'; g.font = '700 54px system-ui, sans-serif'; g.fillText(name, 50, 82);
  g.fillStyle = '#74c9d2'; g.font = '600 22px monospace'; g.fillText('OÙ JE L’AI UTILISÉ', 50, 118);
  g.fillStyle = '#eef8f6'; g.font = '500 35px system-ui, sans-serif';
  let line = '';
  const lines = [];
  for (const w of fact.split(' ')) { const t = line ? `${line} ${w}` : w; if (g.measureText(t).width > W - 100) { lines.push(line); line = w; } else line = t; }
  lines.push(line);
  const max = Math.floor((H - 190) / 46);
  lines.slice(0, max).forEach((l, i) => g.fillText(i === max - 1 && lines.length > max ? `${l}…` : l, 50, 176 + i * 46));
}

// Avion à hélice vu de dos : fuselage de révolution, ailes profilées, verrière, dérive, hélice.
export function buildPlane() {
  const g = new T.Group();
  const white = new T.MeshPhysicalMaterial({ color: 0xf3f5f2, metalness: .2, roughness: .26, clearcoat: 1, clearcoatRoughness: .1 });
  const coral = new T.MeshPhysicalMaterial({ color: 0xe5583f, metalness: .25, roughness: .3, clearcoat: .9 });
  const steel = new T.MeshStandardMaterial({ color: 0xa6b2b7, metalness: .9, roughness: .22 });
  const glass = new T.MeshPhysicalMaterial({ color: 0x0c2c3a, metalness: .15, roughness: .04, clearcoat: 1, envMapIntensity: 2.2 });
  const dark = new T.MeshStandardMaterial({ color: 0x1b2328, metalness: .5, roughness: .5 });
  const add = (o) => { g.add(o); return o; };
  const spline = (pts, n) => new T.SplineCurve(pts.map(([r, y]) => new T.Vector2(r, y))).getPoints(n);
  const fus = new T.Mesh(new T.LatheGeometry(spline([[.025, 0], [.09, .35], [.19, 1.0], [.33, 1.9], [.42, 2.6], [.445, 3.15], [.43, 3.65], [.37, 3.95]], 44), 40), white);
  fus.rotation.x = -Math.PI / 2; fus.position.z = 2.3; add(fus);
  const cowl = new T.Mesh(new T.LatheGeometry(spline([[.37, 3.92], [.375, 4.15], [.33, 4.4], [.17, 4.56], [.05, 4.6]], 14), 40), coral);
  cowl.rotation.x = -Math.PI / 2; cowl.position.z = 2.3; add(cowl);
  const stripe = new T.Mesh(new T.TorusGeometry(.452, .022, 8, 40), coral); stripe.position.z = -.6; add(stripe);
  const shape = (sign, pts) => {
    const s = new T.Shape(); const p = sign > 0 ? pts : [...pts].reverse();
    p.forEach(([x, y], i) => (i ? s.lineTo(sign * x, y) : s.moveTo(sign * x, y))); s.closePath(); return s;
  };
  const wingPts = [[.3, .45], [1.9, -.1], [2.12, -.2], [2.15, -.45], [1.95, -.62], [.3, -.85]];
  const tailPts = [[.2, .3], [1.0, -.05], [1.08, -.3], [.95, -.38], [.2, -.5]];
  const slab = (pts, depth, bevel) => (sign) => new T.ExtrudeGeometry(shape(sign, pts), { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 6 });
  const wingGeo = slab(wingPts, .07, .045), tailGeo = slab(tailPts, .04, .03);
  for (const s of [1, -1]) {
    const w = new T.Group(); w.rotation.z = s * .055; w.position.set(0, -.2, -.32);
    const m = new T.Mesh(wingGeo(s), white); m.rotation.x = -Math.PI / 2; w.add(m);
    const tip = new T.Mesh(new T.BoxGeometry(.22, .06, .5), coral); tip.position.set(s * 2.07, .04, -.12); w.add(tip);
    const rib = new T.Mesh(new T.BoxGeometry(1.6, .012, .045), coral); rib.position.set(s * 1.1, .062, -.02); w.add(rib);
    add(w);
    const t = new T.Mesh(tailGeo(s), white); t.rotation.x = -Math.PI / 2; t.position.set(0, 0, 1.88); add(t);
  }
  const finShape = new T.Shape();
  [[.55, 0], [-.2, .95], [-.62, .95], [-.85, 0]].forEach(([x, y], i) => (i ? finShape.lineTo(x, y) : finShape.moveTo(x, y)));
  finShape.closePath();
  const fin = new T.Mesh(new T.ExtrudeGeometry(finShape, { depth: .05, bevelEnabled: true, bevelThickness: .025, bevelSize: .025, bevelSegments: 2 }), coral);
  fin.rotation.y = Math.PI / 2; fin.position.set(-.025, .1, 1.5); add(fin);
  const canopy = new T.Mesh(new T.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), glass);
  canopy.scale.set(.34, .32, .85); canopy.position.set(0, .34, -.45); add(canopy);
  const prop = new T.Group(); prop.position.z = -2.34;
  const spinner = new T.Mesh(new T.ConeGeometry(.13, .3, 20), steel); spinner.rotation.x = -Math.PI / 2; spinner.position.z = -.1; prop.add(spinner);
  for (let i = 0; i < 3; i++) {
    const arm = new T.Group(); arm.rotation.z = i * Math.PI * 2 / 3;
    const b = new T.Mesh(new T.BoxGeometry(.13, 1.0, .025), dark); b.position.y = .56; b.rotation.y = .35; arm.add(b); prop.add(arm);
  }
  const disc = new T.Mesh(new T.CircleGeometry(1.05, 40), new T.MeshBasicMaterial({ color: 0xcfe8ee, transparent: true, opacity: .09, side: T.DoubleSide, depthWrite: false }));
  disc.position.z = -.02; prop.add(disc); add(prop);
  const lamp = (x, y, z, color) => { const m = new T.Mesh(new T.SphereGeometry(.05, 10, 8), new T.MeshBasicMaterial({ color, toneMapped: false })); m.position.set(x, y, z); return add(m); };
  lamp(2.14, .02, -.5, 0x4cff9a); lamp(-2.14, .02, -.5, 0xff4c58);
  const strobe = lamp(0, 1.02, 2.0, 0xffffff);
  g.userData = { prop, strobe };
  return g;
}
