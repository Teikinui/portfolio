import * as THREE from 'three';
import type { V3 } from '../world';

export type Line = {
  pts: THREE.Vector3[];
  /** Deuxième forme du même tracé (relief → circuit) */
  alt?: THREE.Vector3[];
  w?: number;
  seed?: number;
  /** instant d'apparition dans le groupe, 0 → 1 */
  delay?: number;
  /** 0 : lumière froide, 1 : bleu électrique */
  hue?: number;
  /** la ligne s'interrompt avant la fin (accès refusé) */
  stop?: number;
};

export const v = (p: V3 | number[]) => new THREE.Vector3(p[0], p[1], p[2]);
export function curve(points: THREE.Vector3[], n = 48, tension = 0.5) {
  return new THREE.CatmullRomCurve3(points, false, 'catmullrom', tension).getPoints(n);
}
export function arc(a: V3, b: V3, lift: number, n = 40) {
  const m: V3 = [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + lift, (a[2] + b[2]) / 2];
  return new THREE.QuadraticBezierCurve3(v(a), v(m), v(b)).getPoints(n);
}
/** Piste de circuit : segments droits, coudes à 45°. */
export function trace(points: V3[], per = 8) {
  const out: THREE.Vector3[] = [];
  for (let i = 0; i < points.length - 1; i++) for (let k = 0; k < per; k++) out.push(v(points[i]).lerp(v(points[i + 1]), k / per));
  out.push(v(points[points.length - 1]));
  return out;
}

export function ribbonGeometry(lines: Line[]) {
  const morph = lines.some((l) => l.alt);
  let n = 0, tris = 0;
  for (const l of lines) { n += l.pts.length * 2; tris += (l.pts.length - 1) * 2; }
  const pos = new Float32Array(n * 3), dir = new Float32Array(n * 3), a = new Float32Array(n * 4), b = new Float32Array(n * 4);
  const pos2 = morph ? new Float32Array(n * 3) : null, dir2 = morph ? new Float32Array(n * 3) : null;
  const index = new Uint32Array(tris * 3);
  let o = 0, t = 0;
  const d = new THREE.Vector3();
  const tangent = (pts: THREE.Vector3[], i: number) => {
    d.copy(pts[Math.min(pts.length - 1, i + 1)]).sub(pts[Math.max(0, i - 1)]);
    return d.lengthSq() < 1e-9 ? d.set(1, 0, 0) : d.normalize();
  };
  lines.forEach((l, li) => {
    let len = 0;
    const cum = l.pts.map((p, i) => (i ? (len += p.distanceTo(l.pts[i - 1])) : 0));
    for (let i = 0; i < l.pts.length; i++) {
      for (const side of [-1, 1]) {
        const p = l.pts[i];
        pos.set([p.x, p.y, p.z], o * 3);
        tangent(l.pts, i); dir.set([d.x, d.y, d.z], o * 3);
        if (pos2 && dir2) {
          const alt = l.alt ?? l.pts, q = alt[i];
          pos2.set([q.x, q.y, q.z], o * 3);
          tangent(alt, i); dir2.set([d.x, d.y, d.z], o * 3);
        }
        a.set([len ? cum[i] / len : 0, side, l.seed ?? ((li * 0.618034) % 1), l.delay ?? 0], o * 4);
        b.set([l.w ?? 0.05, len, l.hue ?? 0.5, l.stop ?? 2], o * 4);
        o++;
      }
      if (i) {
        const q = o - 4;
        index.set([q, q + 1, q + 2, q + 1, q + 3, q + 2], t); t += 6;
      }
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aDir', new THREE.BufferAttribute(dir, 3));
  g.setAttribute('aA', new THREE.BufferAttribute(a, 4));
  g.setAttribute('aB', new THREE.BufferAttribute(b, 4));
  if (pos2 && dir2) {
    g.setAttribute('aPos2', new THREE.BufferAttribute(pos2, 3));
    g.setAttribute('aDir2', new THREE.BufferAttribute(dir2, 3));
  }
  g.setIndex(new THREE.BufferAttribute(index, 1));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), Infinity);
  return g;
}

export type RibbonUniforms = ReturnType<typeof ribbonUniforms>;
export function ribbonUniforms(shared: { uPixel: { value: number }; uTime: { value: number }; uFog: { value: THREE.Vector4 }; uDay: { value: number } }, o: { pulse?: number; speed?: number; base?: number; level?: number } = {}) {
  return {
    ...shared,
    uReveal: { value: 0 }, uMorph: { value: 0 }, uFlat: { value: 1 }, uBaseY: { value: 0 },
    uPulse: { value: o.pulse ?? 0.05 }, uSpeed: { value: o.speed ?? 7 }, uBase: { value: o.base ?? 0.35 }, uLevel: { value: o.level ?? 1 },
    uCold: { value: new THREE.Color('#a8d8ff') }, uHot: { value: new THREE.Color('#0066ff') },
  };
}

export function ribbonMaterial(uniforms: RibbonUniforms, morph: boolean) {
  return new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendEquation: THREE.AddEquation,
    defines: morph ? { MORPH: 1 } : {},
    vertexShader: /* glsl */ `
      attribute vec3 aDir; attribute vec4 aA; attribute vec4 aB;
      #ifdef MORPH
      attribute vec3 aPos2; attribute vec3 aDir2;
      #endif
      uniform float uPixel, uMorph, uFlat, uBaseY;
      varying float vT, vSide, vSeed, vDelay, vLen, vHue, vStop, vDist, vThin;
      void main(){
        vec3 p = position, d = aDir;
        #ifdef MORPH
        float m = smoothstep(0., 1., clamp(uMorph * 1.6 - aA.z * .6, 0., 1.));
        p = mix(position, aPos2, m); d = normalize(mix(aDir, aDir2, m) + vec3(1e-4));
        p.y = uBaseY + (p.y - uBaseY) * uFlat;
        #endif
        vec4 mv = modelViewMatrix * vec4(p, 1.);
        vec3 td = (modelViewMatrix * vec4(d, 0.)).xyz;
        vec3 side = cross(td, mv.xyz); float sl = length(side);
        side = sl > 1e-4 ? side / sl : vec3(1., 0., 0.);
        float px = -mv.z * uPixel;
        float w = max(aB.x, px * 1.15);
        vThin = clamp(aB.x / max(px * 1.15, 1e-5), .28, 1.);
        mv.xyz += side * aA.y * w;
        vT = aA.x; vSide = aA.y; vSeed = aA.z; vDelay = aA.w; vLen = aB.y; vHue = aB.z; vStop = aB.w; vDist = -mv.z;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uReveal, uTime, uPulse, uSpeed, uBase, uLevel, uDay; uniform vec3 uCold, uHot; uniform vec4 uFog;
      varying float vT, vSide, vSeed, vDelay, vLen, vHue, vStop, vDist, vThin;
      void main(){
        float grow = clamp(uReveal * 1.7 - vDelay * .7, 0., 1.);
        if (vT > grow || grow <= 0. || vT > vStop) discard;
        float across = 1. - smoothstep(.25, 1., abs(vSide));
        float s = vT * vLen;
        float gap = max(14., vLen * .42);
        float head = fract((s - uTime * uSpeed * (.6 + vSeed * .8)) / gap + vSeed * 7.);
        float pulse = pow(smoothstep(1. - max(uPulse, .02) * 3., 1., head), 2.) * step(.001, uPulse);
        float tip = smoothstep(grow - 2.4 / max(vLen, 1.), grow, vT) * step(grow, .999);
        float refused = step(vStop, 1.) * smoothstep(vStop - 1.6 / max(vLen, 1.), vStop, vT);
        vec3 tint = mix(uCold, uHot, vHue);
        float fog = exp(-uFog.w * uFog.w * vDist * vDist);
        float near = smoothstep(1., 11., vDist) * .92 + .08 * smoothstep(.6, 2., vDist);
        float a = across * (uBase + pulse * .9 + tip) * vThin * fog * near * uLevel;
        // La nuit, la ligne éclaire. Le jour, elle s'imprime.
        vec3 lit = tint * (uBase * .9 + pulse * 4.2 + tip * 3.) + vec3(1.) * pulse * .7;
        lit = mix(lit, vec3(.62, .66, .7) * .8, refused);
        vec3 night = lit * across * vThin * fog * near * uLevel;
        vec3 ink = mix(tint * .5, uHot, .8) * a;
        gl_FragColor = vec4(mix(night, ink, uDay), mix(a * .3, a, uDay));
      }`,
  });
}
