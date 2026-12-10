import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { flightSample, pathAt, WORLD_SPACING, GATE_Z } from './skills-flight-path.js';
import { toolFacts } from '../data/tool-facts.js';
import * as K from './skills-flight-kit.js';
import { buildPlane, drawHolo } from './skills-flight-plane.js';

const px = (z) => flightSample((17 - z) / WORLD_SPACING).x;
const WORLD_Z = [0, 1, 2, 3, 4].map((i) => 17 - WORLD_SPACING * i);
const TITLES = ['CLOUD ET ACCÈS', 'CONTENEURS & VIRTUALISATION', 'AUTOMATISATION', 'RÉSEAUX & SÉCURITÉ', 'SYSTÈMES & STOCKAGE'];
const WORLD_COLOR = [0x79cfff, 0x4fe3cb, 0xffb25e, 0x7ab4ff, 0x8be37f].map((c) => new T.Color(c));
const SKY = new T.Color(0x8cc4e0), HALL = new T.Color(0x0a171d);
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// Une seule scène, une caméra, un renderer, un rAF : le survol traverse cinq mondes sans coupure.
export function mountSkillFlight(panels) {
  const canvas = document.createElement('canvas');
  canvas.className = 'skill-flight__webgl'; canvas.setAttribute('aria-hidden', 'true'); canvas.style.opacity = '0'; canvas.style.pointerEvents = 'none';
  document.body.append(canvas);
  const hud = document.createElement('div'); hud.className = 'skill-flight__hud'; document.body.append(hud);
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  let pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(pixelRatio);
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const scene = new T.Scene();
  scene.background = SKY.clone(); scene.fog = new T.FogExp2(SKY.getHex(), .006);
  const pmrem = new T.PMREMGenerator(renderer), room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, .04);
  scene.environment = environment.texture; scene.environmentIntensity = .55;
  room.dispose(); pmrem.dispose();
  const camera = new T.PerspectiveCamera(62, 1, .1, 150);
  scene.add(camera);
  const hemi = new T.HemisphereLight(0xcfe8f5, 0x0d1a22, .55); scene.add(hemi);
  const key = new T.DirectionalLight(0xdff3ff, .5); key.position.set(-6, 14, 10); scene.add(key); scene.add(key.target);
  const lightA = new T.PointLight(0x79cfff, 60, 30, 1.6), lightB = new T.PointLight(0x79cfff, 80, 36, 1.6); scene.add(lightA, lightB);

  // ---------- matériaux
  const M = (o) => new T.MeshStandardMaterial(o);
  const metal = M({ color: 0x20292f, metalness: .85, roughness: .38 });
  const steel = M({ color: 0x7c8d95, metalness: .9, roughness: .3 });
  const dark = M({ color: 0x0f161a, metalness: .6, roughness: .5 });
  const coral = M({ color: 0xe5694e, metalness: .45, roughness: .34 });
  const glassM = new T.MeshPhysicalMaterial({ color: 0x2f6f82, metalness: .1, roughness: .06, transparent: true, opacity: .55, clearcoat: 1 });
  const cableM = M({ color: 0xffffff, metalness: .2, roughness: .5, vertexColors: true });
  const hazard = (() => { const c = K.cv(128, 32), g = c.getContext('2d'); g.fillStyle = '#e8b53a'; g.fillRect(0, 0, 128, 32); g.fillStyle = '#14181b'; for (let x = -32; x < 160; x += 32) { g.beginPath(); g.moveTo(x, 32); g.lineTo(x + 16, 32); g.lineTo(x + 32, 0); g.lineTo(x + 16, 0); g.fill(); } const t = K.tex(c); t.wrapS = T.RepeatWrapping; return t; })();
  const owned = [hazard];
  const geos = new Map();
  const rbox = (w, h, d, r = .05) => { const k = `${w}|${h}|${d}|${r}`; if (!geos.has(k)) geos.set(k, new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1))); return geos.get(k); };
  const box = (w, h, d, mat, x, y, z, parent = scene, r = .04) => { const m = new T.Mesh(rbox(w, h, d, r), mat); m.position.set(x, y, z); parent.add(m); return m; };
  const glowMat = (c, o = 1) => new T.MeshBasicMaterial({ color: c, toneMapped: false, transparent: o < 1, opacity: o });
  const glowTex = K.glowTexture(); owned.push(glowTex);
  const halo = (c, s, x, y, z, parent = scene, o = .9) => { const sp = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: c, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: o, toneMapped: false })); sp.scale.setScalar(s); sp.position.set(x, y, z); parent.add(sp); return sp; };
  const sign = (text, w, h, x, y, z, yaw = 0, o = {}) => {
    const map = K.signTexture(text, w, h, o); owned.push(map);
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map, toneMapped: false })); m.position.set(x, y, z); m.rotation.y = yaw; scene.add(m); return m;
  };

  // ---------- outils interactifs : sondes invisibles pour le rayon, ancres pour les panneaux holographiques
  const tools = new Map(), clickable = [], anchors = [];
  const proxy = (tool, x, y, z, w, h, d, action, yaw = 0) => {
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ visible: false }));
    m.position.set(x, y, z); m.rotation.y = yaw; m.visible = false; m.userData = { tool, action }; scene.add(m); clickable.push(m);
    if (tool && !tools.has(tool)) tools.set(tool, []);
    if (tool) { tools.get(tool).push(m); anchors.push({ name: tool, point: new T.Vector3(x, y, z) }); }
    return m;
  };

  // ---------- baies instanciées (porte perforée ou serveurs 1U), LED clignotantes + halos additifs
  const racks = [];
  const addRack = (x, z, side, kind = 'open', label = '', tool = '', accent = '#83cdd4') => {
    const yaw = side > 0 ? -Math.PI / 2 : Math.PI / 2;
    racks.push({ x, z, yaw, kind });
    if (label) {
      sign(label, 3.2, .62, x - side * 1.17, 5.3, z, yaw, { kicker: 'BAIE', accent });
      box(.1, .55, .1, steel, x - side * .95, 5.05, z - .9); box(.1, .55, .1, steel, x - side * .95, 5.05, z + .9);
    }
    if (tool) proxy(tool, x, 2.4, z, 1.8, 4.8, 2.2, tool === 'Cloudflare Zero Trust' ? 'identity' : '', yaw);
  };
  const buildRacks = () => {
    const faces = { perf: K.rackFace('perf'), open: K.rackFace('open') };
    const bodyGeo = rbox(1.7, 4.8, 2.2, .06).clone(); bodyGeo.translate(0, 2.4, 0);
    const faceGeo = new T.PlaneGeometry(1.6, 4.4).toNonIndexed(); faceGeo.translate(0, 2.4, 1.101);
    const merged = mergeGeometries([bodyGeo, faceGeo], true);
    const dummy = new T.Object3D();
    const ledGeo = new T.PlaneGeometry(.05, .035), haloGeo = new T.PlaneGeometry(.4, .4);
    const ledMat = new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
    const haloMat = new T.MeshBasicMaterial({ map: glowTex, color: 0xffffff, transparent: true, opacity: .85, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false });
    const LED = 14, nLed = racks.length * LED;
    const leds = new T.InstancedMesh(ledGeo, ledMat, nLed), halos = new T.InstancedMesh(haloGeo, haloMat, nLed);
    ['perf', 'open'].forEach((kind) => {
      const list = racks.filter((r) => r.kind === kind); if (!list.length) return;
      const mat = M({ map: faces[kind].map, emissiveMap: faces[kind].em, emissive: 0xffffff, emissiveIntensity: kind === 'perf' ? 1.4 : 1.15, metalness: .5, roughness: .42 });
      owned.push(faces[kind].map, faces[kind].em);
      const mesh = new T.InstancedMesh(merged, [metal, mat], list.length);
      list.forEach((r, i) => { dummy.position.set(r.x, 0, r.z); dummy.rotation.set(0, r.yaw, 0); dummy.updateMatrix(); mesh.setMatrixAt(i, dummy.matrix); });
      scene.add(mesh);
    });
    const ledState = new Uint8Array(nLed);
    const colors = [new T.Color(0, 0, 0), new T.Color(.12, 1, .55), new T.Color(1, .6, .15), new T.Color(.25, .65, 1)];
    let n = 0;
    racks.forEach((r, ri) => {
      for (let k = 0; k < LED; k++, n++) {
        const lx = k < 9 ? .66 : -.66 + (k - 9) * .28, ly = k < 9 ? .5 + k * .43 : .45 + (k % 3) * .02;
        dummy.position.set(r.x, 0, r.z); dummy.rotation.set(0, r.yaw, 0); dummy.updateMatrix();
        const v = new T.Vector3(lx, ly, 1.112).applyMatrix4(dummy.matrix);
        const d2 = new T.Object3D(); d2.position.copy(v); d2.rotation.y = r.yaw; d2.updateMatrix();
        leds.setMatrixAt(n, d2.matrix); d2.position.add(new T.Vector3(Math.sin(r.yaw), 0, Math.cos(r.yaw)).multiplyScalar(.01)); d2.updateMatrix(); halos.setMatrixAt(n, d2.matrix);
        ledState[n] = (ri * 7 + k * 3) % 5 < 3 ? 1 : (k % 4 === 0 ? 2 : 0);
        leds.setColorAt(n, colors[ledState[n]]); halos.setColorAt(n, colors[ledState[n]]);
      }
    });
    scene.add(leds, halos);
    return { leds, halos, ledState, colors, nLed };
  };

  // ---------- décor : nuages, façade, hall, sol réfléchissant, éclairage
  const cloudTex = [1, 2, 3].map((s) => K.cloudTexture(s)); owned.push(...cloudTex);
  const cloudSprites = [];
  for (let i = 0; i < 70; i++) {
    const high = i % 5 === 0;
    const sp = new T.Sprite(new T.SpriteMaterial({ map: cloudTex[i % 3], transparent: true, opacity: high ? .8 : .96, depthWrite: false, color: high ? 0xf2f9ff : 0xe4f1fa }));
    const a = Math.sin(i * 12.9898) * 43758.5453, r1 = a - Math.floor(a), b = Math.sin(i * 78.233) * 12345.6, r2 = b - Math.floor(b);
    sp.scale.set(16 + r1 * 20, 10 + r2 * 10, 1);
    sp.position.set((r1 - .5) * 100, high ? 12 + r2 * 18 : -1.5 + r2 * 3.2, 38 - r2 * 38 + (high ? -24 : 0) - (i % 3) * 5);
    if (!high && Math.abs(sp.position.x) < 12) sp.position.y = -3.4 - r2; // le couloir d'approche reste dégagé
    scene.add(sp); cloudSprites.push(sp);
  }
  const sun = halo(0xfff2cf, 40, -22, 24, -20, scene, .85);
  const facadeMat = M({ color: 0x1d2b33, metalness: .6, roughness: .5, map: (() => { const t = K.wallTexture(); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(10, 5); owned.push(t); return t; })() });
  const FZ = -8;
  box(40, 30, 1.4, facadeMat, -26.5, 14, FZ); box(40, 30, 1.4, facadeMat, 26.5, 14, FZ); box(13.2, 22.6, 1.4, facadeMat, 0, 18.7, FZ);
  const frameLit = glowMat(0x79cfff);
  box(13.4, .22, .3, frameLit, 0, 7.4, FZ + .8); box(.22, 7.4, .3, frameLit, -6.6, 3.7, FZ + .8); box(.22, 7.4, .3, frameLit, 6.6, 3.7, FZ + .8);
  sign(TITLES[0], 11.6, 1.7, 0, 9.6, FZ + .78, 0, { kicker: 'SURVOL 1/5 · DATA CENTER', size: 120 });
  const HL = 440, HC = FZ - HL / 2;
  const tileTex = K.floorTile(); tileTex.wrapS = tileTex.wrapT = T.RepeatWrapping; tileTex.repeat.set(11, HL / 2); owned.push(tileTex);
  const reflector = new Reflector(new T.PlaneGeometry(22, HL), { clipBias: .003, textureWidth: 512, textureHeight: 512, color: 0x7e969e });
  reflector.rotation.x = -Math.PI / 2; reflector.position.set(0, 0, HC); scene.add(reflector);
  const tileMat = M({ map: tileTex, transparent: true, metalness: .3, roughness: .32, depthWrite: false });
  tileMat.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <fog_fragment>', '#include <fog_fragment>\n#ifdef USE_FOG\n gl_FragColor.a = mix(gl_FragColor.a, 1.0, fogFactor);\n#endif'); };
  const floorFallback = new T.Mesh(new T.PlaneGeometry(22, HL), M({ color: 0x0b1419, metalness: .5, roughness: .4 })); floorFallback.rotation.x = -Math.PI / 2; floorFallback.position.set(0, .003, HC); floorFallback.visible = false; scene.add(floorFallback);
  const tile = new T.Mesh(new T.PlaneGeometry(22, HL), tileMat); tile.rotation.x = -Math.PI / 2; tile.position.set(0, .006, HC); scene.add(tile);
  const wallTex = K.wallTexture(); wallTex.wrapS = wallTex.wrapT = T.RepeatWrapping; wallTex.repeat.set(HL / 4, 2); owned.push(wallTex);
  const wallMat = M({ map: wallTex, metalness: .55, roughness: .6, side: T.DoubleSide });
  for (const x of [-11, 11]) { const w = new T.Mesh(new T.PlaneGeometry(HL, 8.6), wallMat); w.rotation.y = Math.PI / 2; w.position.set(x, 4.3, HC); scene.add(w); }
  const roof = new T.Mesh(new T.PlaneGeometry(22, HL), M({ color: 0x0f1a20, metalness: .6, roughness: .6 })); roof.rotation.x = Math.PI / 2; roof.position.set(0, 8.6, HC); scene.add(roof);
  const endZ = WORLD_Z[4] - 92; box(22, 8.6, .6, wallMat, 0, 4.3, endZ);
  sign('FIN DU SURVOL · CONTACT ↓', 9, 1.2, 0, 4.6, endZ + .35, 0, { kicker: 'MERCI D’AVOIR VOLÉ', accent: '#ff9a78' });
  // Bandes de LED par monde, plafonniers et poutres : source des reflets du sol.
  const stripMats = WORLD_COLOR.map((c) => glowMat(c));
  const bounds = [FZ, ...WORLD_Z.slice(1), WORLD_Z[4] - 92];
  WORLD_COLOR.forEach((c, i) => { const a = bounds[i], b = bounds[i + 1]; for (const x of [-10.8, 10.8]) { const m = new T.Mesh(new T.BoxGeometry(.12, .08, a - b), stripMats[i]); m.position.set(x, .35, (a + b) / 2); scene.add(m); } });
  const lightGeo = new T.BoxGeometry(3.6, .06, .5), beamGeo = new T.BoxGeometry(22, .35, .6);
  const nLight = Math.floor(HL / 7), lights = new T.InstancedMesh(lightGeo, glowMat(0xcfeaf2), nLight * 2), beams = new T.InstancedMesh(beamGeo, metal, nLight), d0 = new T.Object3D();
  for (let i = 0; i < nLight; i++) {
    d0.position.set(0, 8.25, FZ - 4 - i * 7); d0.updateMatrix(); beams.setMatrixAt(i, d0.matrix);
    for (const s of [-1, 1]) { d0.position.set(s * 4.2, 8.52, FZ - 4 - i * 7); d0.updateMatrix(); lights.setMatrixAt(i * 2 + (s > 0 ? 1 : 0), d0.matrix); }
  }
  scene.add(lights, beams);
  // ---------- câbles suspendus entre les baies (TubeGeometry fusionnée, couleurs par sommet)
  const cableGeos = [], cableCols = [0x2ba6c8, 0xe5a64a, 0x2ba6c8, 0x55d19a, 0xdce6ea];
  const cable = (pts, r, col) => {
    const g = new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(([x, y, z]) => new T.Vector3(x, y, z))), 24, r, 6, false);
    const c = new T.Color(col), arr = new Float32Array(g.attributes.position.count * 3); for (let i = 0; i < arr.length; i += 3) { arr[i] = c.r; arr[i + 1] = c.g; arr[i + 2] = c.b; }
    g.setAttribute('color', new T.BufferAttribute(arr, 3)); cableGeos.push(g);
  };

  // ---------- porte de contrôle d'accès
  const gate = new T.Group(); gate.position.set(0, 0, GATE_Z); scene.add(gate);
  const panelTex = (() => { const c = K.cv(256, 512), g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, '#5d6d75'); gr.addColorStop(.5, '#7d8d95'); gr.addColorStop(1, '#556670'); g.fillStyle = gr; g.fillRect(0, 0, 256, 512); for (let y = 24; y < 512; y += 48) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(8, y, 240, 5); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(8, y + 5, 240, 2); } for (const y of [14, 498]) for (let x = 20; x < 256; x += 54) { g.fillStyle = '#2b3a41'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); } return K.tex(c); })();
  owned.push(panelTex);
  const panelMat = M({ map: panelTex, metalness: .9, roughness: .34 });
  const housingMat = M({ color: 0x2a363d, metalness: .85, roughness: .4 });
  const lampMats = [0xff4c58, 0xffb25e, 0x4cff9a].map((c) => glowMat(c, .25)); gate.userData.lamps = lampMats.map((m) => ({ material: m }));
  for (const s of [-1, 1]) {
    box(4.4, 8.2, 1.7, housingMat, s * 6.7, 4.1, 0, gate, .12);
    box(.2, 8.2, 1.76, glowMat(0x79cfff), s * 4.52, 4.1, 0, gate, .02);
    for (let k = 0; k < 3; k++) { const lamp = new T.Mesh(new T.SphereGeometry(.17, 14, 10), lampMats[k]); lamp.position.set(s * 5.6, 5.9 - k * .5, .9); gate.add(lamp); }
  }
  box(17.2, 1.9, 1.7, housingMat, 0, 7.15, 0, gate, .1);
  hazard.wrapT = T.RepeatWrapping; hazard.repeat.set(1, 8);
  const doors = [-1, 1].map((s) => { const g = new T.Group(); g.position.set(s * 2.2, 3.1, 0); const m = new T.Mesh(rbox(4.4, 6.2, .34, .06), panelMat); g.add(m); box(.28, 6.1, .4, coral, -s * 2.1, 0, 0, g, .03); const hz = new T.Mesh(new T.PlaneGeometry(.45, 6.1), new T.MeshBasicMaterial({ map: hazard })); hz.position.set(-s * 1.8, 0, .18); g.add(hz); gate.add(g); return g; });
  for (const s of [-1, 1]) { const rod = new T.Mesh(new T.CylinderGeometry(.09, .09, 4, 10), steel); rod.rotation.z = Math.PI / 2; rod.position.set(s * 2.2, 6.55, .6); gate.add(rod); const cyl = new T.Mesh(new T.CylinderGeometry(.22, .22, 2.2, 12), dark); cyl.rotation.z = Math.PI / 2; cyl.position.set(s * 5.7, 6.55, .6); gate.add(cyl); }
  sign('CONTRÔLE D’ACCÈS · ENTRA ID + ZERO TRUST', 11.4, 1.1, 0, 7.15, GATE_Z + .9, 0, { kicker: '', accent: '#ff9a78', size: 84 });
  const gateScreenCanvas = K.cv(512, 400), gateScreenTex = K.tex(gateScreenCanvas); owned.push(gateScreenTex);
  const drawGate = (status, color, line) => {
    const g = gateScreenCanvas.getContext('2d'); g.fillStyle = '#06141a'; g.fillRect(0, 0, 512, 400); g.strokeStyle = color; g.lineWidth = 8; g.strokeRect(6, 6, 500, 388);
    g.textAlign = 'center'; g.fillStyle = '#9fe1ec'; g.font = '700 44px system-ui'; g.fillText('ENTRA ID', 256, 80);
    g.fillStyle = color; g.font = '800 64px system-ui'; g.fillText(status, 256, 190);
    g.fillStyle = '#e9f6f5'; g.font = '500 29px system-ui'; line.split('\n').forEach((l, i) => g.fillText(l, 256, 262 + i * 40)); g.fillStyle = '#ff9a78'; g.font = '600 24px monospace'; g.fillText('ZERO TRUST · POLITIQUE D’ACCÈS', 256, 366); gateScreenTex.needsUpdate = true;
  };
  const readerGroup = new T.Group(); readerGroup.position.set(-3.4, 0, GATE_Z + 3.4); readerGroup.rotation.y = .5; scene.add(readerGroup);
  box(.7, 1.5, .6, housingMat, 0, .75, 0, readerGroup); box(1.5, 1.2, .14, dark, 0, 1.95, .1, readerGroup, .05);
  const reader = new T.Mesh(new T.PlaneGeometry(1.3, 1.0), new T.MeshBasicMaterial({ map: gateScreenTex, toneMapped: false })); reader.position.set(0, 1.95, .18); reader.rotation.x = -.12; readerGroup.add(reader);
  const badgeRing = new T.Mesh(new T.TorusGeometry(.18, .035, 10, 30), glowMat(0x79cfff)); badgeRing.position.set(0, 1.18, .33); readerGroup.add(badgeRing);
  proxy('Microsoft Entra ID', -3.4, 1.7, GATE_Z + 3.4, 1.8, 2.6, 1, 'identity');
  const warmLight = new T.PointLight(0xffc384, 0, 34, 1.5); warmLight.position.set(0, 4, GATE_Z - 7); scene.add(warmLight);
  const deniedSign = sign('ACCÈS REFUSÉ', 5.2, .95, 0, 3.4, GATE_Z + .5, 0, { kicker: 'ZERO TRUST', accent: '#ff4c58', bg: '#2a080c' }); deniedSign.visible = false;
  const beams2 = [-1.6, 0, 1.6].map((y) => { const m = new T.Mesh(new T.PlaneGeometry(8.6, .06), glowMat(0xff4c58, .9)); m.position.set(0, 3.1 + y, GATE_Z + .75); m.visible = false; scene.add(m); return m; });
  // Tunnel Cloudflare derrière la porte, puis l'application servie sans port public.
  const ringMat = glowMat(0x4be3cf);
  const rings = new T.InstancedMesh(new T.TorusGeometry(3.7, .07, 8, 48), ringMat, 8), tunnelRings = [];
  for (let i = 0; i < 8; i++) { d0.position.set(0, 3.5, GATE_Z - 4 - i * 2.4); d0.rotation.set(0, 0, 0); d0.updateMatrix(); rings.setMatrixAt(i, d0.matrix); }
  scene.add(rings);
  halo(0x4be3cf, 9, 0, 3.4, GATE_Z - 6, scene, .5);
  sign('CLOUDFLARE TUNNEL', 3.4, .62, 4.9, 4.9, GATE_Z - 11, -.35, { kicker: 'TUNNEL SORTANT', accent: '#4be3cf' });
  proxy('Cloudflare Tunnel', 4.4, 3.5, GATE_Z - 11, 2.4, 3.5, 2.4);
  const appSign = sign('APPLICATION', 6.2, 1.3, 0, 3.6, GATE_Z - 20.5, 0, { kicker: 'ACCESSIBLE SANS PORT PUBLIC', accent: '#4be3cf' });
  sign('1 · IDENTITÉ → 2 · POLITIQUE → 3 · TUNNEL', 8.4, .6, 0, 7.3, GATE_Z - 20.4, 0, { accent: '#ff9a78', size: 62 });
  addRack(px(-16) - 5, -16, -1, 'open', 'CLOUDFLARE ZERO TRUST', 'Cloudflare Zero Trust', '#ff9a78');
  // Mondes : titres suspendus à l'entrée (portiques lumineux).
  for (let i = 1; i < 5; i++) {
    const z = WORLD_Z[i] - 12;
    sign(TITLES[i], 10.6, 1.5, 0, 7.4, z, 0, { kicker: `SURVOL ${i + 1}/5`, size: 110, accent: '#' + WORLD_COLOR[i].getHexString() });
    for (const s of [-1, 1]) { box(.3, 8.6, .3, steel, s * 5.5, 4.3, z - .05); box(.1, 7.4, .12, stripMats[i], s * 5.3, 3.7, z + .12); }
    box(11.4, .4, .4, steel, 0, 8.2, z - .05);
  }
  // Slalom dans le couloir du Cloud : îlots alternés autour de la trajectoire.
  [-20, -29.5, -38].forEach((z, i) => { const s = i % 2 ? -1 : 1; addRack(px(z) + s * 3.6, z, s, 'perf'); });
  for (let k = 0; k < 9; k++) {
    const z = -12 - k * 4.2;
    for (const s of [-1, 1]) {
      if (k === 1 && s < 0) continue;
      if (k === 3 && s > 0) { addRack(px(z) + 5.2, z, 1, 'open', 'MICROSOFT ENTRA ID', 'Microsoft Entra ID', '#4be3cf'); continue; }
      addRack(px(z) + s * 5.2, z, s, (k + (s > 0 ? 1 : 0)) % 3 ? 'perf' : 'open');
    }
    if (k % 2 === 0) { cable([[px(z) - 5.2, 4.8, z], [px(z) - 4, 6.4, z - 1], [px(z), 6.9, z - 2.1], [px(z) + 4, 6.4, z - 3.1], [px(z) + 5.2, 4.8, z - 4.2]], .04, cableCols[k % 5]); }
  }
  racks.forEach((r) => { if (r.z > -50 && r.z < -8 && r.kind === 'perf' && Math.abs(r.x) > 6) cable([[r.x, 4.8, r.z], [r.x * .6, 6.6, r.z - 1.2], [r.x * .1, 7.0, r.z - 2.2]], .035, 0x2ba6c8); });

  // ---------- monde 2 : hôtes, conteneurs lévitants, paquets, console Arcane
  const Z1 = WORLD_Z[1];
  [[-78, -1, 'Proxmox', '#ffb25e'], [-95, 1, 'VMware', '#7ab4ff'], [-112, -1, 'Hyper-V', '#4be3cf']].forEach(([z, s, name, c]) => addRack(px(z) + s * 5.6, z, s, 'open', name.toUpperCase(), name, c));
  [-86, -103, -120].forEach((z, i) => { const s = i % 2 ? -1 : 1; addRack(px(z) + s * 5.6, z, s, 'perf'); });
  const crates = [], crateTex = ['#e5694e', '#2f9fae', '#8a9aa3', '#e3dccb'].map((c) => { const t = K.containerTexture(c); owned.push(t); return t; });
  const crateOffMat = M({ color: 0x20282c, metalness: .6, roughness: .6 });
  [-82, -92, -102, -112].forEach((z, i) => {
    const s = i % 2 ? -1 : 1, x = px(z) + s * 3.7, mat = M({ map: crateTex[i], metalness: .55, roughness: .42 });
    const m = new T.Mesh(rbox(2.1, 2.1, 4.4, .08), mat); m.position.set(x, 2.8, z); scene.add(m);
    const pad = new T.Mesh(new T.CylinderGeometry(1.5, 1.5, .08, 36), new T.MeshBasicMaterial({ color: 0x4be3cf, toneMapped: false })); pad.position.set(x, .08, z); scene.add(pad);
    const padHalo = halo(0x4be3cf, 5.5, x, .3, z, scene, .55);
    const beam = new T.Mesh(new T.CylinderGeometry(1.4, 1.5, 2.4, 28, 1, true), new T.MeshBasicMaterial({ color: 0x4be3cf, transparent: true, opacity: .1, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, side: T.DoubleSide })); beam.position.set(x, 1.3, z); scene.add(beam);
    const hit = proxy('Docker', x, 2.8, z, 2.3, 2.3, 4.6, 'crate'); hit.userData.crate = i;
    crates.push({ m, mat, pad, padHalo, beam, on: true, x, z, y: 2.8 });
  });
  const arcCanvas = K.cv(512, 320), arcTex = K.tex(arcCanvas); owned.push(arcTex);
  const drawArcane = () => { const g = arcCanvas.getContext('2d'); g.fillStyle = '#06151b'; g.fillRect(0, 0, 512, 320); g.strokeStyle = '#7fd0da'; g.lineWidth = 6; g.strokeRect(5, 5, 502, 310); g.fillStyle = '#ffb08e'; g.font = '700 44px system-ui'; g.fillText('ARCANE', 28, 66); g.fillStyle = '#9fe1ec'; g.font = '500 26px system-ui'; g.fillText('Cliquez un conteneur : démarrer / arrêter', 28, 104); crates.forEach((c, i) => { g.fillStyle = c.on ? '#4cff9a' : '#ff4c58'; g.beginPath(); g.arc(44, 160 + i * 38, 10, 0, 7); g.fill(); g.fillStyle = '#e9f6f5'; g.font = '600 28px monospace'; g.fillText(`app-${i + 1}   ${c.on ? 'en marche' : 'arrêté'}`, 70, 170 + i * 38); }); arcTex.needsUpdate = true; };
  drawArcane();
  const arcane = new T.Mesh(new T.PlaneGeometry(3.4, 2.1), new T.MeshBasicMaterial({ map: arcTex, toneMapped: false })); arcane.position.set(px(-98) - 6.2, 3.5, -98); arcane.rotation.y = .45; scene.add(arcane);
  proxy('Arcane', arcane.position.x, 3.5, -98, 3.6, 2.3, .8, '');
  const packetCurves = [[0, 1], [1, 2], [2, 3], [3, 0]].map(([a, b]) => { const A = crates[a], B = crates[b]; return new T.CatmullRomCurve3([new T.Vector3(A.x, 3.1, A.z), new T.Vector3((A.x + B.x) / 2, 4.9, (A.z + B.z) / 2), new T.Vector3(B.x, 3.1, B.z)]); });
  const packets = packetCurves.map((c, i) => { const m = new T.Mesh(new T.SphereGeometry(.11, 10, 8), glowMat(0xffb25e)); scene.add(m); return { c, m, h: halo(0xffb25e, .9, 0, 0, 0, scene, .8), a: i, b: (i + 1) % 4 }; });

  // ---------- monde 3 : chaîne de montage, bras robotisés, commit qui traverse la chaîne
  const Z2 = WORLD_Z[2], stations = [];
  const beltTex = (() => { const c = K.cv(64, 128), g = c.getContext('2d'); g.fillStyle = '#1a2227'; g.fillRect(0, 0, 64, 128); for (let y = 0; y < 128; y += 16) { g.fillStyle = '#2c383f'; g.fillRect(2, y, 60, 7); } const t = K.tex(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1, 20); return t; })(); owned.push(beltTex);
  for (const s of [-1, 1]) { box(1.7, .6, 60, M({ map: beltTex, metalness: .4, roughness: .6 }), s * 5.1, .5, Z2 - 46, scene, .12); box(.14, .5, 60, steel, s * 4.18, .85, Z2 - 46); box(.14, .5, 60, steel, s * 6.02, .85, Z2 - 46); }
  const arms = [];
  ['Git', 'n8n', 'Rundeck', 'PowerShell', 'Bash', 'Python', 'Ansible'].forEach((name, i) => {
    const s = i % 2 ? 1 : -1, z = Z2 - 19 - i * 7.6, x = s * 7.9;
    const accent = name === 'Ansible' ? coral : metal;
    box(2.5, 2.4, 2.2, accent, x, 1.2, z); box(2.5, .12, 2.2, steel, x, 2.46, z);
    const face = sign(name.toUpperCase(), 2.1, .5, x - s * 1.28, 1.9, z, -s * Math.PI / 2, { kicker: `ÉTAPE ${i + 1}`, accent: '#ffb25e' }); face.position.y = 1.7;
    const lampMat = new T.MeshBasicMaterial({ color: 0xffb25e, toneMapped: false }); const lamp = new T.Mesh(new T.CylinderGeometry(.2, .2, .35, 16), lampMat); lamp.position.set(x, 2.8, z); scene.add(lamp);
    const lh = halo(0xffb25e, 1.6, x, 3.0, z, scene, .7);
    const base = new T.Group(); base.position.set(x - s * 1.2, 2.5, z); scene.add(base);
    box(.7, .5, .7, steel, 0, .1, 0, base); const lower = new T.Group(); lower.position.y = .35; base.add(lower); box(.34, 1.6, .34, coral, 0, .8, 0, lower, .08);
    const upper = new T.Group(); upper.position.y = 1.6; lower.add(upper); box(.28, 1.4, .28, steel, 0, .7, 0, upper, .06); box(.6, .1, .3, dark, 0, 1.45, 0, upper);
    arms.push({ base, lower, upper, s, i });
    stations.push({ name, lampMat, lh, x, z, i });
    proxy(name, x, 1.5, z, 2.7, 3.2, 2.4, name === 'Ansible' ? 'playbook' : '');
  });
  const items = new T.InstancedMesh(rbox(.9, .6, .9, .08), M({ color: 0xcdb27a, metalness: .2, roughness: .7 }), 20); scene.add(items);
  const orb = new T.Mesh(new T.SphereGeometry(.28, 16, 12), glowMat(0xffd199)); orb.visible = false; scene.add(orb); const orbHalo = halo(0xffd199, 2.4, 0, 0, 0, scene, .9); orbHalo.visible = false;
  const doneMats = [-1, 1].map((s) => { const m = new T.MeshBasicMaterial({ color: 0xff4c58, toneMapped: false }); const l = new T.Mesh(new T.SphereGeometry(.28, 14, 10), m); l.position.set(s * 4.6, 5.4, Z2 - 70); scene.add(l); addRack(s * 5, Z2 - 70, s, 'open'); return m; });

  // ---------- monde 4 : salle réseau, mur pare-feu, tunnel WireGuard, sonde HarfangLab
  const Z3 = WORLD_Z[3];
  addRack(px(-240) + 5.4, -240, 1, 'open', 'CISCO', 'Cisco', '#4be3cf');
  const dns = box(2.6, 2.2, 1.7, metal, px(-222) + 5.6, 1.1, -222); box(2.4, .1, 1.5, steel, px(-222) + 5.6, 2.25, -222);
  sign('DNS / DHCP', 2.4, .5, dns.position.x - 1.45, 1.4, -222, -Math.PI / 2, { kicker: 'SERVEURS RÉSEAU', accent: '#7ab4ff' }); proxy('DNS / DHCP', dns.position.x, 1.5, -222, 2.8, 3, 2.2, 'packet');
  const router = new T.Group(); router.position.set(px(-231) - 5.6, 0, -231); scene.add(router);
  box(2.9, .35, 1.8, steel, 0, 1.3, 0, router); box(2.5, .8, 1.5, metal, 0, 1.75, 0, router); box(.3, 1.3, .3, dark, 0, .65, 0, router);
  for (const x of [-1, 0, 1]) { const a = new T.Mesh(new T.CylinderGeometry(.04, .05, 1.3, 8), dark); a.position.set(x * .9, 2.95, 0); router.add(a); halo(0x7ab4ff, .6, x * .9, 3.6, 0, router, .8); }
  sign('ROUTAGE IP', 2.4, .5, router.position.x + 1.55, 2.4, -231, Math.PI / 2, { kicker: 'ROUTEUR', accent: '#7ab4ff' }); proxy('Routage IP', router.position.x, 1.8, -231, 3.2, 3.8, 2.2, 'packet');
  const fwZ = -250, bricks = [];
  const brickGeo = rbox(1.15, .55, .8, .05); const brickMat = M({ color: 0x5a2a22, metalness: .3, roughness: .7, emissive: 0xff6a1e, emissiveIntensity: .5 });
  const bm = new T.InstancedMesh(brickGeo, brickMat, 240), bd = new T.Object3D(); let bn = 0;
  for (const s of [-1, 1]) for (let r = 0; r < 14; r++) for (let c = 0; c < 6; c++) { const x = s * (4.3 + c * 1.2 + (r % 2) * .6); if (Math.abs(x) > 10.9) continue; bd.position.set(x, .3 + r * .58, fwZ); bd.updateMatrix(); bm.setMatrixAt(bn++, bd.matrix); }
  bm.count = bn; scene.add(bm);
  const fwLit = glowMat(0xff7a2e); for (const s of [-1, 1]) { box(.12, 8, .9, fwLit, s * 3.9, 4, fwZ); }
  sign('FORTIGATE', 3.2, .62, -7.6, 5.5, fwZ + .5, 0, { kicker: 'PARE-FEU', accent: '#ff7a2e' }); sign('OPNSENSE', 3.2, .62, 7.6, 5.5, fwZ + .5, 0, { kicker: 'PARE-FEU', accent: '#ff7a2e' });
  proxy('FortiGate', -7.6, 3.5, fwZ, 6, 7, 1, ''); proxy('OPNsense', 7.6, 3.5, fwZ, 6, 7, 1, '');
  const wgRings = [];
  for (let i = 0; i < 6; i++) { const r = new T.Mesh(new T.TorusGeometry(3.7, .06, 8, 48), new T.MeshBasicMaterial({ color: 0x7ab4ff, toneMapped: false })); r.position.set(0, 3.5, -256 - i * 2.2); scene.add(r); wgRings.push(r); }
  sign('WIREGUARD', 3.4, .62, 4.9, 5.1, -257, -.35, { kicker: 'TUNNEL VPN', accent: '#7ab4ff' }); proxy('WireGuard', 4.6, 3.5, -258, 2.4, 3.5, 2.4, 'tunnel');
  const probe = new T.Group(); probe.position.set(-5.4, 0, -274); scene.add(probe);
  box(1.4, .8, 1.4, metal, 0, .4, 0, probe); const probeBall = new T.Mesh(new T.SphereGeometry(.8, 28, 18), new T.MeshPhysicalMaterial({ color: 0x1f6f8a, metalness: .3, roughness: .1, clearcoat: 1, emissive: 0x0f5d78, emissiveIntensity: .8 })); probeBall.position.y = 1.9; probe.add(probeBall);
  const probeRing = new T.Mesh(new T.TorusGeometry(1.15, .05, 8, 40), glowMat(0x4be3cf)); probeRing.position.y = 1.9; probe.add(probeRing);
  const alertHalo = halo(0xff4c58, 5, -5.4, 1.9, -274, scene, 0);
  sign('HARFANGLAB', 3.2, .62, -5.4, 4.0, -274, .35, { kicker: 'SONDE EDR', accent: '#4be3cf' }); proxy('HarfangLab', -5.4, 1.9, -274, 2.4, 3.2, 2.4, 'alert');
  const fibers = [-1, 1].map((s) => new T.CatmullRomCurve3([[s * 9.4, .9, -207], [s * 9.4, .9, -246], [s * 9.4, .9, -280]].map(([x, y, z]) => new T.Vector3(x, y, z))));
  fibers.forEach((c) => { const m = new T.Mesh(new T.TubeGeometry(c, 40, .06, 6), glowMat(0x4be3cf, .75)); scene.add(m); });
  const pulses = []; fibers.forEach((c, k) => { for (let i = 0; i < 6; i++) { const m = new T.Mesh(new T.SphereGeometry(.14, 8, 6), glowMat(0xffffff)); scene.add(m); pulses.push({ c, m, o: i / 6, k }); } });
  const pkt = new T.Mesh(new T.SphereGeometry(.3, 14, 10), glowMat(0xffd199)); pkt.visible = false; scene.add(pkt); const pktHalo = halo(0xffd199, 2.2, 0, 0, 0, scene, .9); pktHalo.visible = false;
  const pktRoute = new T.CatmullRomCurve3([[px(-222) + 4, 2.4, -222], [px(-231) - 4, 3, -231], [px(-240) + 3, 2.6, -240], [0, 3.2, fwZ + 1], [0, 3.5, -258], [0, 3.6, -280]].map(([x, y, z]) => new T.Vector3(x, y, z)));

  // ---------- monde 5 : serveurs Linux, NAS, console Intune, parc de postes
  const Z4 = WORLD_Z[4];
  [[-300, -1, 'Debian', '#ff6a8c'], [-312, -1, 'Ubuntu', '#ff9a45'], [-324, -1, 'Red Hat', '#ff5252'], [-306, 1, 'Synology', '#4be3cf'], [-318, 1, 'TrueNAS', '#7ab4ff']].forEach(([z, s, name, c]) => addRack(px(z) + s * 5.4, z, s, 'open', name.toUpperCase(), name, c));
    const intuneCanvas = K.cv(512, 320), intuneTex = K.tex(intuneCanvas); owned.push(intuneTex);
  const drawIntune = (done) => { const g = intuneCanvas.getContext('2d'); g.fillStyle = '#06151b'; g.fillRect(0, 0, 512, 320); g.strokeStyle = '#7fd0da'; g.lineWidth = 6; g.strokeRect(5, 5, 502, 310); g.fillStyle = '#ffb08e'; g.font = '700 44px system-ui'; g.fillText('MICROSOFT INTUNE', 28, 66); g.fillStyle = '#9fe1ec'; g.font = '500 27px system-ui'; g.fillText('Déploiement d’application → postes', 28, 108); g.fillStyle = '#16323b'; g.fillRect(28, 150, 456, 26); g.fillStyle = done ? '#4cff9a' : '#ffb25e'; g.fillRect(28, 150, 456 * (done ? 1 : .08), 26); g.fillStyle = '#e9f6f5'; g.font = '600 30px monospace'; g.fillText(done ? 'Installation terminée' : 'Cliquez pour déployer', 28, 238); intuneTex.needsUpdate = true; };
  drawIntune(false);
  const intune = new T.Mesh(new T.PlaneGeometry(3.4, 2.1), new T.MeshBasicMaterial({ map: intuneTex, toneMapped: false })); intune.position.set(px(-331) + 5.2, 3.8, -331); intune.rotation.y = -.5; scene.add(intune);
  proxy('Microsoft Intune', intune.position.x, 3.8, -331, 3.6, 2.3, .8, 'deploy');
  const monitorTex = (() => { const c = K.cv(128, 80), g = c.getContext('2d'); g.fillStyle = '#d9e6ea'; g.fillRect(0, 0, 128, 80); g.fillStyle = '#2c4b57'; g.fillRect(0, 0, 128, 11); g.fillStyle = '#fff'; for (let i = 0; i < 5; i++) g.fillRect(10, 22 + i * 11, 40 + (i * 23) % 60, 5); g.fillStyle = '#7fb6c8'; g.fillRect(96, 54, 24, 18); return K.tex(c); })(); owned.push(monitorTex);
  const monitors = new T.InstancedMesh(new T.PlaneGeometry(1.5, .95), new T.MeshBasicMaterial({ map: monitorTex, toneMapped: false }), 12);
  const desks = new T.InstancedMesh(rbox(2.2, .12, 1.1, .03), M({ color: 0x8f99a0, metalness: .5, roughness: .4 }), 12), mstate = [];
  let mn = 0;
  for (const s of [-1, 1]) for (let k = 0; k < 6; k++) {
    const z = -336 - k * 3.3 + (s > 0 ? 1.5 : 0), x = s * 7.4;
    bd.position.set(x, 1.0, z); bd.rotation.set(0, 0, 0); bd.updateMatrix(); desks.setMatrixAt(mn, bd.matrix);
    bd.position.set(x - s * .1, 1.75, z); bd.rotation.set(0, -s * Math.PI / 2 + s * .25, 0); bd.updateMatrix(); monitors.setMatrixAt(mn, bd.matrix); monitors.setColorAt(mn, new T.Color(.35, .55, .65));
    box(.1, 1.0, .1, steel, x, .5, z); mstate.push({ z, done: -1 }); mn++;
  }
  scene.add(desks, monitors);
  sign('PARC DE POSTES', 3.6, .62, 4.2, 4.6, -341, -.5, { kicker: 'APPLICATIONS DÉPLOYÉES', accent: '#8be37f' });

  // ---------- LED, câbles fusionnés, ombres
  const rackSet = buildRacks();
  scene.add(new T.Mesh(mergeGeometries(cableGeos), cableM));
  const shadowTex = (() => { const c = K.cv(64, 64), g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(0,0,0,.7)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return K.tex(c); })(); owned.push(shadowTex);
  const blob = new T.Mesh(new T.PlaneGeometry(5, 5), new T.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })); blob.rotation.x = -Math.PI / 2; blob.position.y = .02; scene.add(blob);

  // ---------- avion 3D
  const plane = buildPlane(); scene.add(plane);
  const { prop, strobe } = plane.userData;
  // ---------- panneau holographique ancré à l'objet (texte réel, ancré hors de l'axe central)
  const holoCanvas = K.cv(1024, 560), holoTex = K.tex(holoCanvas); owned.push(holoTex);
  const holoMat = new T.MeshBasicMaterial({ map: holoTex, transparent: true, opacity: 0, depthTest: false, toneMapped: false });
  const holo = new T.Mesh(new T.PlaneGeometry(5.4, 2.95), holoMat); holo.renderOrder = 20; holo.visible = false; scene.add(holo);
  const hoverBox = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1, 1, 1)), new T.LineBasicMaterial({ color: 0xff9a78, toneMapped: false, depthTest: false })); hoverBox.visible = false; hoverBox.renderOrder = 19; scene.add(hoverBox);
  let holoName = '', pointed = '';

  const raycaster = new T.Raycaster(), pointer = new T.Vector2();
  let active = -1, target = 0, current = 0, frame = 0, disposed = false, previous = 0, ema = 16, frames = 0, quality = 2, doorOpen = 0, heading = 0, roll = 0, autoOpen = false, blink = 0;
  const play = { t0: -99 }, packetRun = { t0: -99 }, deploy = { t0: -99 };
  const gateState = () => panels[0].dataset.access || 'closed';
  const LIMIT_T = (17 - (GATE_Z + 3.8)) / WORLD_SPACING;
  const act = (name) => panels.forEach((p) => p.querySelector(`[data-action="${name}"]`)?.click());
  const syncHud = () => { const src = panels[active]; hud.querySelectorAll('[data-action]').forEach((b) => { const o = src?.querySelector(`[data-action="${b.dataset.action}"]`); if (o) { b.textContent = o.textContent; if (o.hasAttribute('aria-pressed')) b.setAttribute('aria-pressed', o.getAttribute('aria-pressed')); } }); };
  const trigger = (action, now = performance.now() / 1000) => {
    if (action === 'playbook') play.t0 = now; if (action === 'packet') packetRun.t0 = now; if (action === 'deploy') deploy.t0 = now;
    if (action === 'restart') crates.forEach((c) => { c.on = true; }); drawArcane();
    if (action === 'container') { crates[0].on = panels[1].querySelector('[data-action="container"]')?.getAttribute('aria-pressed') !== 'true'; drawArcane(); }
  };
  const controls = (index) => {
    hud.replaceChildren();
    for (const selector of ['.skill-flight__nav', '.skill-flight__actions']) {
      const source = panels[index].querySelector(selector); if (!source) continue;
      const clone = source.cloneNode(true);
      clone.querySelectorAll('button, a').forEach((item, n) => {
        item.addEventListener('click', (event) => {
          event.preventDefault();
          const original = source.querySelectorAll('button, a')[n]; original.click();
          if (item.dataset.action) trigger(item.dataset.action);
          syncHud();
        });
      });
      hud.append(clone);
    }
  };
  const ledTick = (time) => {
    const { leds, halos, ledState, colors, nLed } = rackSet;
    for (let i = 0; i < nLed; i += 1) {
      const r = Math.sin(i * 12.9898 + Math.floor(time * 3.2) * 78.233) * 43758.5453; const f = r - Math.floor(r);
      if (f < .07) { ledState[i] = (ledState[i] + 1 + (f > .035 ? 1 : 0)) % 4; leds.setColorAt(i, colors[ledState[i]]); halos.setColorAt(i, colors[ledState[i]]); }
    }
    leds.instanceColor.needsUpdate = true; halos.instanceColor.needsUpdate = true;
  };
  const tmp = new T.Vector3(), tmp2 = new T.Vector3(), camTarget = new T.Vector3(), look = new T.Vector3();
  const paint = (time) => {
    frame = requestAnimationFrame(paint);
    const rawDt = previous ? (time - previous) / 1000 : .016, dt = Math.min(rawDt, .05); previous = time;
    const t = time / 1000;
    ema += (rawDt * 1000 - ema) * .05; frames++;
    if (frames % 40 === 0) window.__skillFps = Math.round(1000 / ema);
    if (frames > 90 && frames % 60 === 0 && ema > 24 && quality > 0) {
      quality--; if (quality === 1) { pixelRatio = 1; renderer.setPixelRatio(1); canvas.width = 0; } else { reflector.visible = false; floorFallback.visible = true; }
      ema = 16;
    }
    // Porte : s'ouvre au centre du vol si l'utilisateur est autorisé ; reste fermée et rouge s'il est bloqué.
    const st = gateState();
    const maxT = st === 'open' ? 5 : LIMIT_T;
    if (st === 'closed' && !autoOpen && (current > LIMIT_T - .06 || target > LIMIT_T + .02)) { autoOpen = true; setTimeout(() => { if (gateState() === 'closed') { act('identity'); trigger('identity'); syncHud(); } }, 500); }
    if (current < LIMIT_T - .2) autoOpen = false;
    current += (Math.min(target, maxT) - current) * Math.min(1, dt * 5.5);
    const p = pathAt(current), q = pathAt(current + .012), r = pathAt(current - .012);
    const h = Math.atan2(-(q.x - r.x), -(q.z - r.z));
    heading += (h - heading) * Math.min(1, dt * 8);
    roll += ((-(q.x - 2 * p.x + r.x) * 30) - roll) * Math.min(1, dt * 6);
    plane.position.set(p.x, p.y + Math.sin(t * 1.3) * .04, p.z);
    plane.rotation.set(Math.sin(t * .9) * .012 + .015, heading, roll, 'YXZ');
    prop.rotation.z += dt * 55; strobe.visible = Math.floor(t * 1.6) % 2 === 0;
    camTarget.set(p.x + Math.sin(heading) * 7.1, p.y + 1.95, p.z + Math.cos(heading) * 7.1);
    camera.position.lerp(camTarget, 1 - Math.exp(-dt * 9));
    look.set(p.x - Math.sin(heading) * 14, p.y + .1, p.z - Math.cos(heading) * 14); camera.lookAt(look);
    camera.rotateZ(-roll * .25);
    window.__sk = { current, target, cam: camera.position.toArray(), pl: plane.position.toArray(), heading, roll };
    const inside = smooth(-2, -15, camera.position.z);
    scene.background.copy(SKY).lerp(HALL, inside); scene.fog.color.copy(scene.background); scene.fog.density = .006 + inside * .011;
    cloudSprites.forEach((s) => { s.visible = camera.position.z > -30; });
    sun.visible = camera.position.z > -20;
    const wi = Math.min(4, Math.max(0, current)), w0 = Math.floor(wi), col = tmp2.copy(WORLD_COLOR[w0]).lerp(WORLD_COLOR[Math.min(4, w0 + 1)], smooth(.6, 1, wi - w0));
    lightA.color.copy(col); lightB.color.copy(col);
    lightA.position.set(p.x, 5.6, p.z - 3); lightB.position.set(p.x, 5.4, p.z - 20);
    key.position.set(p.x - 6, 14, p.z + 6); key.target.position.set(p.x, 0, p.z - 8); key.intensity = .55 - inside * .4; hemi.intensity = .65 - inside * .35;
    blob.position.x = p.x; blob.position.z = p.z; blob.visible = p.z < -8; blob.scale.setScalar(.8 + (1 - Math.min(1, p.y / 6)) * .6);
    // Porte
    const target0 = st === 'open' ? 1 : 0; doorOpen += (target0 - doorOpen) * Math.min(1, dt * 2.2);
    doors.forEach((d, i) => { d.position.x = (i ? 1 : -1) * (2.2 + 4.1 * doorOpen); });
    warmLight.intensity = doorOpen * 420; badgeRing.scale.setScalar(1 + Math.sin(t * 5) * .08 * (st === 'closed' ? 1 : 0));
    if (gate.userData.lamps) gate.userData.lamps.forEach((l, k) => { l.material.opacity = ([st === 'blocked', st === 'closed', st === 'open'][k]) ? 1 : .22; });
    deniedSign.visible = st === 'blocked'; beams2.forEach((b, i) => { b.visible = st === 'blocked'; b.material.opacity = .6 + Math.sin(t * 6 + i) * .4; });
    if (gate.userData.st !== st) { gate.userData.st = st; if (st === 'open') drawGate('ACCORDÉ', '#4cff9a', 'Identité vérifiée\nTunnel → application'); else if (st === 'blocked') drawGate('REFUSÉ', '#ff4c58', 'Zero Trust bloque\ncette identité'); else drawGate('VÉRIFIER', '#ffb25e', 'Touchez le lecteur :\nprésenter l’identité'); }
    // Conteneurs
    crates.forEach((c, i) => { const bob = Math.sin(t * 1.4 + i * 1.7) * .12; c.m.position.y = c.y + (c.on ? bob : -.5); c.m.material = c.on ? c.mat : crateOffMat; c.pad.material.color.setHex(c.on ? 0x4be3cf : 0xff4c58); c.padHalo.material.color.setHex(c.on ? 0x4be3cf : 0xff4c58); c.beam.visible = c.on; c.padHalo.material.opacity = c.on ? .55 : .25; });
    packets.forEach((k) => { const live = crates[k.a].on && crates[k.b].on; k.m.visible = k.h.visible = live; if (live) { const u = (t * .22 + k.a * .25) % 1; k.c.getPoint(u, tmp); k.m.position.copy(tmp); k.h.position.copy(tmp); } });
    // Chaîne d'automatisation
    const pt = t - play.t0;
    stations.forEach((s, i) => { const lit = pt > i * 1.0 + .6; s.lampMat.color.setHex(pt < 0 ? (Math.sin(t * 2 + i) > .2 ? 0xffb25e : 0x8a5a24) : lit ? 0x4cff9a : 0xffb25e); s.lh.material.color.copy(s.lampMat.color); });
    arms.forEach((a) => { const w = pt > 0 && pt < 9 ? 1 : .35; a.base.rotation.y = -a.s * (.5 + Math.sin(t * 1.1 * w + a.i) * .5 * w); a.lower.rotation.z = -a.s * (.7 + Math.sin(t * 1.6 * w + a.i * 1.7) * .35 * w); a.upper.rotation.z = a.s * (.9 + Math.cos(t * 1.3 * w + a.i) * .3 * w); });
    orb.visible = orbHalo.visible = pt > 0 && pt < 9; if (orb.visible) { const k = Math.min(6, pt / 1.0), i0 = Math.floor(k), i1 = Math.min(6, i0 + 1), f = k - i0; orb.position.set(stations[i0].x + (stations[i1].x - stations[i0].x) * f, 3.4 + Math.sin(f * Math.PI) * .6, stations[i0].z + (stations[i1].z - stations[i0].z) * f); orbHalo.position.copy(orb.position); }
    doneMats.forEach((m) => m.color.setHex(pt > 7.5 ? 0x4cff9a : 0xff4c58));
    beltTex.offset.y = -t * .5;
    for (let i = 0; i < 20; i++) { const s = i < 10 ? -1 : 1, u = ((i % 10) * 6.2 + t * 2.4) % 60; bd.position.set(s * 5.1, 1.1, Z2 - 16 - u); bd.rotation.set(0, 0, 0); bd.updateMatrix(); items.setMatrixAt(i, bd.matrix); }
    items.instanceMatrix.needsUpdate = true;
    // Réseau
    wgRings.forEach((g, i) => { const off = panels[3].dataset.tunnel === 'off'; g.material.color.setHex(off ? 0x55303a : 0x7ab4ff); g.scale.setScalar(1 + Math.sin(t * 3 - i) * .02); });
    const alert = panels[3].dataset.alert === 'true';
    probeRing.rotation.x = t * 1.5; probeRing.rotation.y = t * .9; alertHalo.material.opacity = alert ? .5 + Math.sin(t * 9) * .4 : 0; probeBall.material.emissive.setHex(alert ? 0xff2a3a : 0x0f5d78);
    pulses.forEach((u) => { u.c.getPoint((u.o + t * .05 * (u.k ? 1 : -1)) % 1 < 0 ? 0 : (u.o + t * .05) % 1, tmp); u.m.position.copy(tmp); });
    const kt = t - packetRun.t0; pkt.visible = pktHalo.visible = kt > 0 && kt < 7; if (pkt.visible) { pktRoute.getPoint(kt / 7, pkt.position); pktHalo.position.copy(pkt.position); }
    // Postes
    const dt2 = t - deploy.t0; let changed = false;
    mstate.forEach((m, i) => { const d = dt2 > 0 ? (dt2 > .5 + i * .55 + 1.1 ? 2 : dt2 > .5 + i * .55 ? 1 : 0) : 0; if (m.done !== d) { m.done = d; monitors.setColorAt(i, d === 2 ? new T.Color(.3, 1, .55) : d === 1 ? new T.Color(1, .75, .3) : new T.Color(.35, .55, .65)); changed = true; } });
    if (changed) monitors.instanceColor.needsUpdate = true;
    if (dt2 > 0 && dt2 < 9) { const done = dt2 > .5 + 11 * .55 + 1.1; if (done !== deploy.done) { deploy.done = done; drawIntune(done); } } else if (deploy.done) { deploy.done = false; drawIntune(false); }
    if (frames % 6 === 0) ledTick(t);
    // Panneau holographique + survol
    let sel = null;
    if (pointed) sel = anchors.filter((a) => a.name === pointed).sort((a, b) => a.point.distanceToSquared(plane.position) - b.point.distanceToSquared(plane.position))[0];
    if (!sel) { let best = 1e9; for (const a of anchors) { const dz = plane.position.z - a.point.z; if (dz < -4 || dz > 22) continue; const d = Math.abs(dz - 9) + Math.abs(a.point.x - plane.position.x) * .15; if (d < best) { best = d; sel = a; } } }
    if (sel && sel.name !== holoName) { holoName = sel.name; drawHolo(holoCanvas, sel.name, toolFacts[sel.name] || ''); holoTex.needsUpdate = true; }
    const side = sel ? (sel.point.x - p.x >= 0 ? 1 : -1) : 1;
    if (sel) { tmp.set(Math.max(-5.6, Math.min(5.6, sel.point.x + (sel.point.x - p.x >= 0 ? -.2 : .2))), 6.1, sel.point.z + .4); holo.position.lerp(tmp, holo.visible ? Math.min(1, dt * 7) : 1); holo.rotation.y = heading * .6 + side * -.12; }
    holo.visible = !!sel; holoMat.opacity += ((sel ? 1 : 0) - holoMat.opacity) * Math.min(1, dt * 8);
    if (sel && Math.abs(sel.point.x - p.x) > 9) holoMat.opacity = 0;
    if (active >= 0) {
      const w = window.innerWidth, hh = window.innerHeight;
      if (canvas.width !== Math.round(w * renderer.getPixelRatio()) || canvas.height !== Math.round(hh * renderer.getPixelRatio())) {
        renderer.setSize(w, hh, false); camera.aspect = w / hh; camera.updateProjectionMatrix();
        reflector.getRenderTarget().setSize(Math.round(w * renderer.getPixelRatio() * .5), Math.round(hh * renderer.getPixelRatio() * .5));
      }
      renderer.render(scene, camera);
    }
  };
  const update = (index, progress) => {
    if (disposed) return;
    if (index < 0) { if (frame) { cancelAnimationFrame(frame); frame = 0; previous = 0; } active = -1; canvas.style.pointerEvents = 'none'; return; }
    if (active !== index) {
      panels[active]?.classList.remove('has-sk-webgl'); active = index;
      panels[index].classList.add('has-sk-webgl'); controls(index);
    }
    target = Math.max(0, Math.min(4.95, index + progress));
    const o = Math.min(1, index === 0 ? progress * 8 : 1, index === 4 ? (1 - progress) * 8 : 1);
    canvas.style.opacity = String(o); canvas.style.pointerEvents = o > .5 ? 'auto' : 'none';
    if (!frame) frame = requestAnimationFrame(paint);
  };
  const hover = (event) => {
    if (active < 0) return;
    const rc = canvas.getBoundingClientRect(); pointer.set((event.clientX - rc.left) / rc.width * 2 - 1, -(event.clientY - rc.top) / rc.height * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(clickable, false)[0]?.object;
    canvas.style.cursor = hit ? 'pointer' : 'default'; pointed = hit?.userData.tool || '';
    if (hit) { hit.geometry.computeBoundingBox(); const b = hit.geometry.boundingBox; hoverBox.scale.set(b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z); hoverBox.position.copy(hit.position); hoverBox.rotation.copy(hit.rotation); } hoverBox.visible = !!hit;
    return hit;
  };
  canvas.addEventListener('pointermove', hover);
  canvas.addEventListener('pointerleave', () => { pointed = ''; hoverBox.visible = false; });
  canvas.addEventListener('click', (e) => {
    const hit = hover(e); if (!hit) return;
    const a = hit.userData.action;
    if (a === 'crate') { const c = crates[hit.userData.crate]; c.on = !c.on; drawArcane(); panels[1].querySelector('[data-feedback]').textContent = c.on ? 'Arcane redémarre le conteneur.' : 'Arcane arrête ce conteneur ; les autres continuent.'; return; }
    if (a) { act(a); trigger(a); syncHud(); }
  });
  const dispose = () => {
    if (disposed) return; disposed = true; cancelAnimationFrame(frame);
    panels.forEach((p) => p.classList.remove('has-sk-webgl')); hud.remove(); canvas.style.opacity = '0';
    setTimeout(() => canvas.remove(), 370);
    const geoms = new Set(), mats = new Set();
    scene.traverse((n) => { if (n.geometry) geoms.add(n.geometry); if (n.material) [].concat(n.material).forEach((m) => mats.add(m)); });
    geos.forEach((g) => geoms.add(g)); geoms.forEach((g) => g.dispose());
    mats.forEach((m) => { Object.values(m).forEach((v) => { if (v && v.isTexture) v.dispose(); }); m.dispose(); });
    owned.forEach((t) => t.dispose()); reflector.dispose?.(); environment.dispose(); renderer.dispose();
  };
  return { update, highlight: () => {}, dispose };
}
