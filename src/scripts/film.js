// Scène unique du film : un champ de particules monochrome qui passe par
// 4 formations au fil du défilement.
//   0 · le champ (une surface calme qui ondule)
//   1 · l'accès : un flux entonné vers un anneau, puis un flux ordonné (Zero Trust)
//   2 · l'automatisation : une grille de blocs identiques
//   3 · l'infrastructure : trois plateaux superposés reliés par des colonnes de flux
import {
  BufferGeometry,
  Float32BufferAttribute,
  Points,
  ShaderMaterial,
  Scene,
  PerspectiveCamera,
  WebGLRenderer,
  AdditiveBlending,
  NormalBlending,
  Color,
} from 'three';

const vert = /* glsl */ `
  attribute vec3 posC;
  attribute vec3 posD;
  attribute vec4 aB;
  attribute vec2 aD;
  attribute float aRand;

  uniform float uTime;
  uniform float uMorph;
  uniform float uIntro;
  uniform float uSize;
  uniform float uPixel;
  uniform float uAlpha;
  uniform vec2  uOffset;
  uniform float uShift;
  uniform vec2  uPointer;
  uniform float uPush;
  uniform float uAspect;

  varying float vAlpha;

  float ease(float x) { return x < 0.5 ? 4.0 * x * x * x : 1.0 - pow(-2.0 * x + 2.0, 3.0) / 2.0; }
  float stage(float m, float i) { return ease(clamp((m - i) * 1.45 - aRand * 0.45, 0.0, 1.0)); }

  vec3 fieldPos(vec3 p) {
    float w = sin(p.x * 0.55 + uTime * 0.42) * 0.3
            + sin(p.z * 0.85 - uTime * 0.31 + p.x * 0.2) * 0.2
            + sin((p.x + p.z) * 1.7 + uTime * 0.6) * 0.04;
    return vec3(p.x, p.y + w, p.z);
  }

  vec3 gatePos() {
    if (aB.w > 0.5) {
      // la porte : un cadre rectangulaire debout, que le flux traverse
      float t = fract(aB.y / 6.2831853 + uTime * 0.015) * 4.0;
      float hw = 0.85, hh = 1.35;
      vec2 q;
      if (t < 1.0) q = vec2(mix(-hw, hw, t), hh);
      else if (t < 2.0) q = vec2(hw, mix(hh, -hh, t - 1.0));
      else if (t < 3.0) q = vec2(mix(hw, -hw, t - 2.0), -hh);
      else q = vec2(-hw, mix(-hh, hh, t - 3.0));
      float j = (aB.z - 0.6);
      return vec3(j * 0.22, q.y + j * 0.05, q.x + j * 0.05);
    }
    float u = fract(aB.x + uTime * 0.035);
    float x = mix(-7.5, 6.0, u);
    float funnel = mix(3.2, 0.62, smoothstep(-7.5, -0.15, x));
    float r = x < 0.0 ? funnel * aB.z : 0.05 + 0.14 * aB.z;
    return vec3(x, r * cos(aB.y), r * sin(aB.y));
  }

  vec3 stackPos() {
    vec3 p = posD;
    if (aD.x > 0.5) p.y = mix(-1.15, 1.15, fract(aD.y + uTime * 0.1));
    return p;
  }

  void main() {
    float m = uMorph;
    float k0 = stage(m, 0.0);
    float k1 = stage(m, 1.0);
    float k2 = stage(m, 2.0);

    vec3 p = fieldPos(position);
    p = mix(p, gatePos(), k0);
    p = mix(p, posC, k1);
    p = mix(p, stackPos(), k2);

    // turbulence pendant les transitions
    float turb = k0 * (1.0 - k0) + k1 * (1.0 - k1) + k2 * (1.0 - k2);
    float s = aRand * 6.2831;
    p += vec3(sin(s * 3.0 + uTime), cos(s * 2.0 + uTime * 0.8), sin(s * 5.0 - uTime * 0.6)) * turb * 0.9;

    // respiration
    p += vec3(sin(uTime * 0.5 + s), cos(uTime * 0.4 + s * 1.3), sin(uTime * 0.45 + s * 0.7)) * 0.018;

    // entrée : les points arrivent d'une dispersion
    float intro = ease(clamp(uIntro * 1.4 - aRand * 0.4, 0.0, 1.0));
    p = mix(p * 2.6 + vec3(0.0, 0.0, 4.0) * (aRand - 0.5), p, intro);

    p.xy += uOffset;
    p.x += uShift * max(k1, k2);

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;

    // le curseur écarte les points autour de lui (en espace écran, quelle que soit la rotation)
    vec2 pd = gl_Position.xy / gl_Position.w - uPointer;
    pd.x *= uAspect;
    float pr = length(pd);
    float lift = uPush * smoothstep(0.34, 0.0, pr);
    vec2 pdir = pd / max(pr, 0.001);
    pdir.x /= uAspect;
    gl_Position.xy += pdir * lift * lift * 0.2 * gl_Position.w;

    float depth = clamp(1.0 - (-mv.z - 7.0) / 26.0, 0.25, 1.0);
    float near = clamp(1.0 - (-mv.z - 6.0) / 12.0, 0.0, 1.0);
    float fieldNear = (1.0 - k0) * near;
    gl_PointSize = uSize * uPixel * (0.55 + aRand * 0.9) * (10.0 / -mv.z) * (1.0 + (1.0 - k0) * 0.45 + 1.5 * fieldNear) * (1.0 + lift * 0.6);

    float streamBoost = (aB.w < 0.5 && fract(aB.x + uTime * 0.035) > 0.555) ? 1.0 : 0.0;
    float fieldBoost = (1.0 + 1.6 * (1.0 - k0)) * mix(1.0, 0.8 + 0.8 * near, 1.0 - k0);
    vAlpha = uAlpha * fieldBoost * (0.3 + 0.7 * aRand) * depth * intro * (1.0 + streamBoost * k0 * (1.0 - k1) * 0.8);
  }
`;

const frag = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.12, d) * vAlpha;
    if (a < 0.003) discard;
    gl_FragColor = vec4(uColor, a);
  }
`;

function rand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildGeometry(n) {
  const r = rand(7);
  const posA = new Float32Array(n * 3);
  const posC = new Float32Array(n * 3);
  const posD = new Float32Array(n * 3);
  const aB = new Float32Array(n * 4);
  const aD = new Float32Array(n * 2);
  const aRand = new Float32Array(n);

  // A : nappe en grille régulière
  const gridCols = Math.round(Math.sqrt(n * 1.15));
  const gridRows = Math.ceil(n / gridCols);
  // C : grille 5 x 3 de blocs identiques (points sur les arêtes et faces)
  const cols = 4, rows = 3, gap = 1.2, size = 0.72;
  // D : trois plateaux, colonnes de flux
  const plates = [-1.15, 0, 1.15];
  const columns = [[-1.1, -0.5], [0.2, 0.45], [1.2, -0.3], [-0.35, 0.8], [0.8, 0.9]];

  for (let i = 0; i < n; i++) {
    aRand[i] = r();

    // A : surface vers l'horizon
    const gx = i % gridCols, gz = Math.floor(i / gridCols);
    const ax = (gx / (gridCols - 1) - 0.5) * 16;
    const az = 4.8 - (gz / (gridRows - 1)) * 16.4;
    posA.set([ax, -1.65 - az * 0.15 - Math.max(az, 0) ** 2 * 0.09, az], i * 3);

    // B : paramètres du flux
    const isRing = r() < 0.14 ? 1 : 0;
    aB.set([r(), r() * Math.PI * 2, 0.2 + Math.sqrt(r()) * 0.8, isRing], i * 4);

    // C
    const cell = Math.floor(r() * cols * rows);
    const cx = (cell % cols) - (cols - 1) / 2;
    const cy = Math.floor(cell / cols) - (rows - 1) / 2;
    const face = Math.floor(r() * 3);
    const u = (r() - 0.5) * size, v = (r() - 0.5) * size, w = (r() < 0.5 ? -0.5 : 0.5) * size;
    let lx, ly, lz;
    if (r() < 0.55) {
      // arêtes : deux coordonnées aux bords
      const e = [(r() < 0.5 ? -0.5 : 0.5) * size, (r() < 0.5 ? -0.5 : 0.5) * size, u];
      const k = Math.floor(r() * 3);
      [lx, ly, lz] = k === 0 ? [e[2], e[0], e[1]] : k === 1 ? [e[0], e[2], e[1]] : [e[0], e[1], e[2]];
    } else {
      [lx, ly, lz] = face === 0 ? [w, u, v] : face === 1 ? [u, w, v] : [u, v, w];
    }
    posC.set([cx * gap + lx, cy * gap + ly, lz], i * 3);

    // D
    if (r() < 0.2) {
      const c = columns[Math.floor(r() * columns.length)];
      aD.set([1, r()], i * 2);
      posD.set([c[0] + (r() - 0.5) * 0.06, 0, c[1] + (r() - 0.5) * 0.06], i * 3);
    } else {
      const py = plates[Math.floor(r() * plates.length)];
      let px = (r() - 0.5) * 3.8, pz = (r() - 0.5) * 2.5;
      if (r() < 0.35) { // bords des plateaux, plus denses
        if (r() < 0.5) px = (r() < 0.5 ? -1.9 : 1.9); else pz = (r() < 0.5 ? -1.25 : 1.25);
      }
      aD.set([0, 0], i * 2);
      posD.set([px, py + (r() - 0.5) * 0.03, pz], i * 3);
    }
  }

  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(posA, 3));
  g.setAttribute('posC', new Float32BufferAttribute(posC, 3));
  g.setAttribute('posD', new Float32BufferAttribute(posD, 3));
  g.setAttribute('aB', new Float32BufferAttribute(aB, 4));
  g.setAttribute('aD', new Float32BufferAttribute(aD, 2));
  g.setAttribute('aRand', new Float32BufferAttribute(aRand, 1));
  return g;
}

export function createFilm(canvas, { reducedMotion = false } = {}) {
  let renderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' });
  } catch {
    return null;
  }
  if (!renderer.getContext()) return null;

  const small = Math.min(window.innerWidth, window.innerHeight) < 700 || (navigator.hardwareConcurrency || 8) <= 4;
  const count = small ? 7000 : 16000;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr);

  const scene = new Scene();
  const camera = new PerspectiveCamera(34, 1, 0.1, 60);
  camera.position.set(0, 0.6, 10.5);

  const material = new ShaderMaterial({
    vertexShader: vert,
    fragmentShader: frag,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uMorph: { value: 0 },
      uIntro: { value: reducedMotion ? 1 : 0 },
      uSize: { value: 2.5 },
      uPixel: { value: dpr },
      uAlpha: { value: 0.75 },
      uOffset: { value: [0, 0] },
      uShift: { value: 0 },
      uPointer: { value: [0, 0] },
      uPush: { value: 0 },
      uAspect: { value: 1 },
      uColor: { value: new Color('#ecebe6') },
    },
  });

  const points = new Points(buildGeometry(count), material);
  points.frustumCulled = false;
  scene.add(points);

  const state = { target: 0, morph: 0, pointer: [0, 0], ptr: [0, 0], cursor: [0, 0], push: 0, pushTarget: 0, running: true, visible: true, t0: performance.now(), last: 0 };

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    material.uniforms.uAspect.value = w / h;
    const narrow = w < 760;
    state.narrow = narrow;
    const wide = w / h;
    material.uniforms.uOffset.value = narrow ? [0, 3.1] : [wide > 1.5 ? 1.9 : 1.4, 0.35];
    material.uniforms.uShift.value = narrow ? 0 : (wide > 1.5 ? 1.0 : 0.6);
    camera.position.z = narrow ? 21 : wide < 1.2 ? 13 : 10.5;
    material.uniforms.uSize.value = narrow ? 3.4 : 2.5;
  }

  function setTheme(theme) {
    const light = theme === 'light';
    material.uniforms.uColor.value.set(light ? '#0f1012' : '#ecebe6');
    material.blending = light ? NormalBlending : AdditiveBlending;
    material.uniforms.uAlpha.value = light ? 0.62 : 0.75;
    material.needsUpdate = true;
  }

  function frame(now) {
    if (!state.running) return;
    requestAnimationFrame(frame);
    if (!state.visible) return;
    const realDt = Math.min((now - (state.last || now)) / 1000, 0.25);
    const dt = Math.min(realDt, 0.05);
    state.last = now;

    const u = material.uniforms;
    if (!reducedMotion) u.uTime.value += dt;
    if (u.uIntro.value < 1) u.uIntro.value = Math.min(1, u.uIntro.value + realDt / 2.4);

    state.morph += (state.target - state.morph) * (reducedMotion || state.snap ? 1 : 1 - Math.exp(-realDt * 3.2));
    state.snap = false;
    u.uMorph.value = state.morph;

    state.ptr[0] += (state.pointer[0] - state.ptr[0]) * (1 - Math.exp(-dt * 2.5));
    state.ptr[1] += (state.pointer[1] - state.ptr[1]) * (1 - Math.exp(-dt * 2.5));

    // le répulseur suit le curseur avec un léger retard, et s'éteint quand il quitte la page
    state.cursor[0] += (state.pointer[0] - state.cursor[0]) * (1 - Math.exp(-dt * 12));
    state.cursor[1] += (state.pointer[1] - state.cursor[1]) * (1 - Math.exp(-dt * 12));
    state.push += (state.pushTarget - state.push) * (1 - Math.exp(-dt * 6));
    u.uPointer.value = [state.cursor[0], -state.cursor[1]];
    u.uPush.value = state.push;

    // la caméra tourne doucement autour des formations construites
    const build = Math.min(Math.max(state.morph - 0.6, 0), 2.4);
    const t = u.uTime.value;
    const gate = Math.min(Math.max(state.morph, 0), 1) * (1 - Math.min(Math.max(state.morph - 1, 0), 1));
    points.rotation.y = state.ptr[0] * 0.18 + Math.sin(t * 0.12) * 0.06 + build * 0.16 - gate * 0.62;
    const fieldTilt = state.narrow ? (1 - Math.min(Math.max(state.morph, 0), 1)) * 0.3 : 0;
    points.rotation.x = state.ptr[1] * 0.08 + Math.min(build, 1) * 0.2 + fieldTilt;
    camera.position.y = 0.6 + state.ptr[1] * 0.25;

    renderer.render(scene, camera);
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });
  if (!reducedMotion) {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    window.addEventListener('pointermove', (e) => {
      state.pointer[0] = (e.clientX / window.innerWidth) * 2 - 1;
      state.pointer[1] = (e.clientY / window.innerHeight) * 2 - 1;
      state.pushTarget = 0; // le curseur n'écarte plus les points (pas de trou autour de la souris)
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => { state.pushTarget = 0; });
  }
  document.addEventListener('visibilitychange', () => { state.visible = !document.hidden; state.last = 0; });
  requestAnimationFrame(frame);

  return {
    setMorph(v, snap = false) { state.target = v; if (snap) { state.snap = true; material.uniforms.uIntro.value = 1; } },
    setVisible(v) {
      const next = v && !document.hidden;
      if (next !== state.visible) { state.visible = next; state.last = 0; }
    },
    setTheme,
  };
}
