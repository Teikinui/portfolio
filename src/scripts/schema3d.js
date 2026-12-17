import * as T from 'three';
import { CSS2DObject, CSS2DRenderer } from 'three/addons/renderers/CSS2DRenderer.js';
import { projectScenes } from '../data/project-scenes3d.js';
import { families, linkGeom, toolFacts, VB_D } from '../data/skills-scenes.js';
import { makeModel } from './schema3d-models.js';

const unit = 32;
const up = new T.Vector3(0, 1, 0);
const view = new T.Vector3(12, 14, 25);
const mobileLayout = matchMedia('(max-width: 640px)');
const readPalette = (fig) => {
  const style = getComputedStyle(fig);
  const read = (token, fallback) => new T.Color(style.getPropertyValue(token).trim() || fallback);
  const palette = Object.fromEntries(['white', 'sand', 'grey', 'teal', 'wood', 'green', 'red'].map((tone) => [tone, read(`--v-${tone}`, '#a7b6c0')]));
  for (const tone of ['teal', 'green', 'wood', 'red']) palette[tone].lerp(palette.white, .18);
  return { ...palette, ink: new T.Color('#37484e'), accent: read('--accent', '#ff8a6b'), edge: new T.Color('#37484e'),
    edgeKey: read('--accent', '#ff8a6b'), arrow: read('--ink-2', '#929c9d'), led: palette.green };
};

function blueprint(fig) {
  const id = fig.dataset.scene;
  if (!id.startsWith('sk-')) return { ...projectScenes[id], viewBox: [0, 0, 340, 250] };
  const family = families.find((f) => `sk-${f.id}` === id);
  const mobile = mobileLayout.matches;
  const nodes = family.nodes.map((n) => {
    const [x, y] = mobile ? n.m : [n.x, n.y];
    return { ...n, x, y: y - 10, label: n.label.join('|'),
      labelAt: [x + ((mobile ? n.mlx : n.lx) ?? 0), y + ((mobile ? n.mly : n.ly) ?? 32)],
      tip: n.tools.map((tool) => toolFacts[tool]).find(Boolean),
      size: n.kind === 'host' ? 1.65 : 1,
    };
  });
  if (family.id === 'containers') {
    const host = nodes.find((n) => n.kind === 'host');
    nodes.filter((n) => n.ct).forEach((n, i) => { n.host = host; n.slot = [i % 2, i >> 1]; });
    if (mobile) nodes.find((n) => n.id === 'ct1').labelAt = [250, 198];
    else nodes.find((n) => n.id === 'ct1').labelAt = [host.x + 12, 128];
  }
  // Keep captions out of the vertical paths, which pass directly under these meshes.
  const mobileCaptions = {
    entra: [260, 17], zt: [190, 233], arcane: [148, 48],
    git: [80, 17], pipe: [260, 17], tasks: [188, 230],
    dhcp: [80, 15], fw: [260, 15], router: [321, 230], inet: [317, 414],
    intune: [80, 99], postes: [262, 15],
  };
  nodes.forEach((n) => {
    if (mobile && mobileCaptions[n.id]) n.labelAt = mobileCaptions[n.id];
    else if (!mobile && ['zt', 'fw', 'postes'].includes(n.id)) n.labelAt = [n.x, n.y - 43];
  });
  const links = family.links.map((link) => {
    const { vx, vy } = linkGeom(family, link, mobile ? 'm' : 'd');
    const via = family.id === 'network' && mobile && link.a === 'wg' ? [[33, 330], [29, 268], [30, 176], [57, 134], [153, 126]] : undefined;
    return { ...link, via, at: via ? [75, 339] : [vx, vy], tone: link.cls === 'lk--adm' ? 'admin' : link.cls === 'lk--back' ? 'back' : undefined };
  });
  const barrier = family.deny && (mobile ? family.deny.m : [family.deny.x, family.deny.y]);
  return { nodes, links, barrier, viewBox: mobile ? [0, 0, 360, family.vbm] : VB_D };
}

export function mountSchema(fig, onContextLoss) {
  const stage = fig.querySelector('[data-schema3d]');
  if (!stage) return;
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, failIfMajorPerformanceCaveat: matchMedia('(pointer: coarse)').matches });
  if (!gl) return;
  const renderer = new T.WebGLRenderer({ canvas, context: gl, alpha: true, antialias: true });
  // Three can count a draw even if the driver rejected its shader.
  // Leave the SVG visible if the first frame fails or a later rebuild breaks.
  let shaderFailed = false;
  renderer.debug.onShaderError = () => { shaderFailed = true; };
  const labels = new CSS2DRenderer();
  labels.domElement.className = 'schema3d__labels';
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', fig.querySelector('svg').getAttribute('aria-label'));
  canvas.className = 'schema3d__canvas';
  const tip = document.createElement('div');
  tip.className = 'schema3d__tip';
  tip.setAttribute('role', 'status');
  tip.hidden = true;
  stage.replaceChildren(canvas, labels.domElement, tip);

  const camera = new T.OrthographicCamera(-1, 1, 1, -1, .1, 85);
  const home = camera.clone();
  home.position.copy(view);
  home.lookAt(0, 0, 0);
  home.updateMatrixWorld();
  const right = new T.Vector3().setFromMatrixColumn(home.matrixWorld, 0);
  const screenUp = new T.Vector3().setFromMatrixColumn(home.matrixWorld, 1);
  const toward = view.clone().normalize();
  const scene = new T.Scene();
  const sun = new T.DirectionalLight('#fff2e4', 2.0);
  sun.position.set(-5, 9, 6);
  scene.add(new T.HemisphereLight('#f1fbff', '#888799', 1.55), sun);
  const content = new T.Group();
  scene.add(content);
  const timer = new T.Timer();
  timer.connect(document);
  const events = new AbortController();
  const on = (el, type, fn) => el.addEventListener(type, fn, { signal: events.signal });
  const packetPose = new T.Object3D();
  const ndc = new T.Vector3();
  const ray = new T.Raycaster(), cursor = new T.Vector2(), tilt = new T.Vector2();
  const hits = [];
  let plan, palette, nodes, links, picks, packets, barrier, blocked, muted, marks, phase, leg, legAt;
  let width, height, hover, focus, pinned, external = {}, tipAnchor, tipText;
  let labelsDirty = true;

  // Project the authored points onto horizontal planes. Layout reads exactly at the
  // reference angle; real 3D surfaces and curves separate as the camera moves.
  function world([x, y], level = .65) {
    const [minX, minY, w, h] = plan.viewBox;
    const point = right.clone().multiplyScalar((x - minX - w / 2) / unit)
      .addScaledVector(screenUp, (minY + h / 2 - y) / unit);
    return point.addScaledVector(toward, (level - point.y) / toward.y);
  }

  function label(text, point, style = '', element = document.createElement('span')) {
    element.className = style;
    element.textContent = text;
    if (element.tagName !== 'BUTTON') element.setAttribute('aria-hidden', 'true');
    const object = new CSS2DObject(element);
    object.position.copy(point);
    content.add(object);
    return element;
  }

  function clear() {
    content.traverse((object) => {
      object.geometry?.dispose();
      object.material?.dispose();
      if (object.isInstancedMesh) object.dispose();
    });
    content.clear();
    labels.domElement.replaceChildren();
  }

  function activate(id) {
    const node = nodes[id];
    if (node.ct) fig.dispatchEvent(new CustomEvent('schema:activate', { detail: { id } }));
    else if (!node.tools?.length) { pinned = pinned === id ? null : id; applyState(); }
    else fig.dispatchEvent(new CustomEvent('schema:activate', { detail: { id, tool: node.tools[0] } }));
  }

  function build() {
    clear();
    plan = blueprint(fig);
    palette = readPalette(fig);
    nodes = {}; picks = [];
    for (const n of plan.nodes) {
      const model = makeModel(n.kind, palette, n.key);
      model.group.scale.setScalar(n.size ?? 1);
      const center = world([n.x, n.y]);
      if (n.host) {
        center.copy(nodes.host.group.position).add(new T.Vector3((n.slot[0] - .5) * 1.34, .56 + .23, (n.slot[1] - .5) * 1.04));
        model.group.scale.setScalar(1.25);
      }
      model.group.position.copy(center);
      model.group.position.y -= new T.Box3().setFromObject(model.group).getCenter(new T.Vector3()).y - center.y;
      content.add(model.group);
      const title = n.label.replaceAll('|', ' ') || `Conteneur Docker ${Number(n.id.slice(2)) + 1}`;
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.schemaNode = n.id;
      button.setAttribute('aria-label', title);
      label('', center, 'schema3d__node', button);
      button.addEventListener('focus', () => { focus = n.id; applyState(); });
      button.addEventListener('blur', () => { focus = null; applyState(); });
      button.addEventListener('click', () => activate(n.id));
      model.surfaces.forEach((mesh) => { mesh.userData.id = n.id; picks.push(mesh); });
      const caption = n.label ? label(n.label.replaceAll('|', '\n'), world(n.labelAt ?? [n.x, n.y + 32]), `schema3d__name${n.key ? ' is-key' : ''}`) : null;
      nodes[n.id] = { ...n, ...model, title, caption, center, button };
    }
    links = plan.links.map(makeLink);
    for (const note of plan.notes ?? []) label(note.text, world(note.at), 'schema3d__note');
    barrier = null;
    if (plan.barrier) {
      const [x, y] = plan.barrier;
      const { group } = makeModel('barrier', palette);
      const caption = label('Accès refusé', world([x - (mobileLayout.matches ? 77 : 83), y]), 'schema3d__verb is-denied');
      group.position.copy(world([x, y], .30));
      content.add(group);
      barrier = { group, caption };
    }
    packets = new T.InstancedMesh(new T.IcosahedronGeometry(.081, 0), new T.MeshBasicMaterial(), Math.max(1, links.length * 2));
    packets.instanceMatrix.setUsage(T.DynamicDrawUsage);
    packets.frustumCulled = false;
    packets.count = 0;
    content.add(packets);
    links.forEach((link) => {
      const tone = link.tone === 'admin' ? palette.teal : palette.accent;
      link.packetColor = tone.clone().lerp(palette.white, .20);
    });
    content.updateMatrixWorld(true);
    applyState();
    labelsDirty = true;
  }

  function makeLink(link) {
    const a = nodes[link.a], b = nodes[link.b];
    const points = [a.center.clone(), ...(link.via ?? []).map((p) => world(p)), b.center.clone()];
    // Trim in camera-space so vertical and horizontal links clear the mesh silhouette.
    for (const [i, neighbor, node] of [[0, 1, a], [points.length - 1, points.length - 2, b]]) {
      const delta = points[neighbor].clone().sub(points[i]);
      const length = Math.hypot(delta.dot(right), delta.dot(screenUp));
      const trim = node.ct ? .43 : node.kind === 'dockerNas' || node.kind === 'debian' ? 1.23 : .95;
      points[i].addScaledVector(delta, Math.min(.38, trim / length));
    }
    const midway = points[0].clone().lerp(points.at(-1), .5).addScaledVector(toward, .06);
    const curve = new T.CatmullRomCurve3(points.length === 2 ? [points[0], midway, points[1]] : points);
    const tone = link.tone === 'admin' ? palette.teal : link.tone === 'back' ? palette.arrow : palette.accent.clone().lerp(palette.arrow, .57);
    const material = new T.MeshBasicMaterial({ color: tone });
    const shaft = new T.Mesh(new T.TubeGeometry(curve, points.length > 2 ? 24 : 10, .032, 5), material);
    const head = new T.Mesh(new T.ConeGeometry(.097, .22, 8), material);
    head.position.copy(curve.getPoint(1));
    const tangent = curve.getTangent(1);
    head.scale.y = Math.min(1.9, 1 / Math.hypot(tangent.dot(right), tangent.dot(screenUp)));
    head.quaternion.setFromUnitVectors(up, tangent);
    content.add(shaft, head);
    const caption = link.verb ? label(link.verb, world(link.at), 'schema3d__verb') : null;
    return { ...link, curve, shaft, head, caption };
  }

  function applyState() {
    if (!nodes) return;
    const svg = fig.querySelector('svg');
    blocked = fig.dataset.fmode === 'block';
    phase = fig.dataset.phase;
    muted = new Set([...svg.querySelectorAll('.nd.is-off')].map((n) => n.dataset.node));
    marks = new Set([...svg.querySelectorAll('.nd.on')].map((n) => n.dataset.node));
    const inspected = nodes[focus ?? hover ?? pinned];
    for (const n of Object.values(nodes)) {
      const off = muted.has(n.id), reached = marks.has(n.id);
      if (n.ct) {
        n.button.setAttribute('aria-pressed', String(!off));
        n.button.setAttribute('aria-label', `${n.title} : ${off ? 'démarrer' : 'arrêter'}`);
      }
      const dim = off || blocked && ['app', 'tun'].includes(n.id);
      const highlight = n === inspected || external.ids?.includes(n.id);
      if (n.caption) n.caption.classList.toggle('is-muted', dim);
      for (const { material, userData: { tone } } of n.surfaces) {
        material.color.copy(tone === 'led' && phase && !reached ? palette.grey : palette[tone] ?? palette.led);
        if (dim) material.color.lerp(palette.ink, .70);
        material.emissive.copy(highlight ? palette.accent : reached ? palette.green : palette.ink);
        material.emissiveIntensity = highlight ? .34 : reached ? .12 : 0;
      }
    }
    links.forEach((link) => {
      link.enabled = !(blocked && link.gate || muted.has(link.a) || muted.has(link.b));
      link.shaft.visible = link.head.visible = link.enabled;
      if (link.caption) link.caption.hidden = !link.enabled;
    });
    if (barrier) { barrier.group.visible = blocked; barrier.caption.hidden = !blocked; }
    const message = external.tip;
    const anchor = inspected && (!message || focus || hover) ? inspected : nodes[message?.id];
    let text = anchor === inspected && inspected ? inspected.tip ?? inspected.title : message?.text;
    if (anchor?.ct && message?.id === anchor.id && message.text) text = message.text;
    if (message?.title && message.id === anchor?.id) text = `${message.title} — ${message.text}`;
    tipAnchor = anchor?.center;
    if (text !== tipText) { tipText = text; tip.textContent = text ?? ''; tip.hidden = !text; }
  }

  function resize() {
    width = fig.clientWidth; height = fig.clientHeight;
    if (!width || !height) return;
    const [, , w, h] = plan.viewBox;
    const scale = Math.min(width / w, height / h) * unit;
    Object.assign(camera, { left: -width / scale / 2, right: width / scale / 2, top: height / scale / 2, bottom: -height / scale / 2 });
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    labels.setSize(width, height);
    labelsDirty = true;
  }

  function placeTip() {
    if (!tipAnchor || tip.hidden) return;
    ndc.copy(tipAnchor).project(camera);
    const x = (1 + ndc.x) * width / 2;
    const y = (1 - ndc.y) * height / 2;
    const px = T.MathUtils.clamp(x, tip.offsetWidth / 2 + 5, width - tip.offsetWidth / 2 - 5);
    const below = y - tip.offsetHeight - 33 < 4;
    tip.classList.toggle('is-below', below);
    tip.style.transform = `translate(${px - tip.offsetWidth / 2}px, ${below ? y + 32 : y - tip.offsetHeight - 33}px)`;
    tip.style.setProperty('--tip-x', `${T.MathUtils.clamp(x - px + tip.offsetWidth / 2, 10, tip.offsetWidth - 10)}px`);
  }

  function addPacket(link, t, i, scale = 1) {
    if (!link?.enabled || t < 0 || t > 1) return i;
    link.curve.getPointAt(t, packetPose.position);
    packetPose.scale.setScalar(scale);
    packetPose.updateMatrix();
    packets.setMatrixAt(i, packetPose.matrix);
    packets.setColorAt(i, link.packetColor);
    return i + 1;
  }

  function animate() {
    timer.update();
    const elapsed = timer.getElapsed();
    const time = elapsed;
    const x = view.x + tilt.x * .58, y = view.y + tilt.y * .37;
    if (Math.abs(camera.position.x - x) + Math.abs(camera.position.y - y) > .001) {
      camera.position.x = T.MathUtils.damp(camera.position.x, x, 6, timer.getDelta());
      camera.position.y = T.MathUtils.damp(camera.position.y, y, 6, timer.getDelta());
      camera.lookAt(0, 0, 0);
      labelsDirty = true;
    }
    let count = 0;
    if (plan.tracks) {
      for (const track of plan.tracks) {
        const tick = (time / 1.25) % (track.length + .7);
        const step = Math.floor(tick);
        const edge = links.find((l) => l.a === track[step] && l.b === track[step + 1]);
        count = addPacket(edge, tick - step, count, 1.25);
        count = addPacket(edge, tick - step - .19, count, .68);
      }
      if (nodes.debian) {
        const step = Math.floor((time % 7) / 1.25);
        for (const mesh of nodes.debian.surfaces) {
          const tone = mesh.userData.tone;
          if (tone.startsWith('led')) mesh.material.color.copy(+tone.slice(3) < step ? palette.led : palette.ink);
        }
      }
    } else if (phase === 'run') {
      count = addPacket(leg, (elapsed - legAt) / .68, count, 1.55);
    } else {
      links.forEach((link, index) => { count = addPacket(link, (elapsed * .37 + index * .28) % 1, count); });
    }
    packets.count = count;
    packets.instanceMatrix.needsUpdate = true;
    if (packets.instanceColor) packets.instanceColor.needsUpdate = true;
    renderer.render(scene, camera);
    if (shaderFailed && !stage.hidden) queueMicrotask(onContextLoss);
    if (labelsDirty) { labels.render(scene, camera); labelsDirty = false; }
    placeTip();
  }

  function pick(event) {
    const rect = canvas.getBoundingClientRect();
    cursor.set(2 * (event.clientX - rect.left) / rect.width - 1, 1 - 2 * (event.clientY - rect.top) / rect.height);
    ray.setFromCamera(cursor, camera);
    hits.length = 0;
    ray.intersectObjects(picks, false, hits);
    return hits[0]?.object.userData.id;
  }

  function dispose() {
    renderer.setAnimationLoop(null);
    events.abort();
    sizeObserver.disconnect(); themeObserver.disconnect(); timer.dispose();
    stage.hidden = true;
    delete fig.dataset.schemaLive;
    clear();
    renderer.dispose(); renderer.forceContextLoss();
    stage.replaceChildren();
  }

  on(canvas, 'pointermove', (event) => {
    if (event.pointerType === 'touch') return;
    const id = pick(event);
    tilt.copy(cursor);
    canvas.style.cursor = id ? 'pointer' : '';
    if (hover !== id) { hover = id; applyState(); }
  });
  on(canvas, 'pointerleave', () => { tilt.set(0, 0); hover = null; applyState(); });
  on(canvas, 'click', (event) => { const id = pick(event); if (id) activate(id); });
  on(canvas, 'webglcontextlost', onContextLoss);
  on(fig, 'keydown', (event) => { if (event.key === 'Escape') { pinned = null; applyState(); } });
  on(fig, 'schema:state', (event) => { external = event.detail; applyState(); });
  on(fig, 'schema:leg', (event) => {
    const [a, b] = event.detail;
    leg = links.find((link) => link.a === a && link.b === b);
    legAt = timer.getElapsed();
  });
  on(mobileLayout, 'change', () => { build(); resize(); });
  const themeObserver = new MutationObserver(() => { build(); resize(); });
  const sizeObserver = new ResizeObserver(resize);
  try {
    camera.position.copy(view);
    camera.lookAt(0, 0, 0);
    build(); resize();
    fig.dispatchEvent(new Event('sk:show'));
    animate();
    if (shaderFailed || renderer.info.render.triangles === 0 || gl.isContextLost()) { dispose(); return; }
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    sizeObserver.observe(fig);
    stage.hidden = false;
    fig.dataset.schemaLive = '';
    renderer.setAnimationLoop(animate);
    return dispose;
  } catch (error) {
    dispose();
    throw error;
  }
}
