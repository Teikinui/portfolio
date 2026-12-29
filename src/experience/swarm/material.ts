/** Matière instanciée : N pièces chanfreinées qui passent d'une formation à l'autre dans le vertex shader. */
import * as THREE from 'three';
import { BUMP, HAZE, HAZE_PARS, LOOK, NEAR_FADE, NOISE } from '../kit/hardware';

export type SwarmUniforms = ReturnType<typeof swarmUniforms>;
export function swarmUniforms(texture: THREE.DataTexture, rows: number) {
  return {
    ...LOOK,
    uData: { value: texture },
    uRows: { value: rows },
    uFrom: { value: 0 }, uTo: { value: 0 }, uMix: { value: 0 },
    uStagger: { value: 1.6 },
    /** dispersion autour du trajet */
    uArc: { value: 3 },
    /** point de passage commun (xyz) et force d'attraction (w) : les pièces voyagent en flux */
    uVia: { value: new THREE.Vector4() },
    uShrink: { value: 0.4 },
    uIntro: { value: 0 },
    /** repère mobile de l'objet qui porte la première formation */
    uRig: { value: new THREE.Matrix4() }, uRigQ: { value: new THREE.Vector4(0, 0, 0, 1) }, uRigS: { value: 1 }, uRigOpen: { value: 0 },
  };
}

const COMMON = /* glsl */ `
uniform highp sampler2D uData;
uniform float uRows, uFrom, uTo, uMix, uStagger, uArc, uShrink, uTime, uIntro, uRigS, uRigOpen, uFocusR;
uniform vec4 uVia, uRigQ, uFocus; uniform mat4 uRig;
#ifdef SWARM_MIRROR
uniform float uMirrorY;
#endif
attribute vec3 aCorner; attribute vec3 aInset;
varying vec3 vLocal, vHalf, vFace, vW3; varying vec4 vMat; varying float vSeed, vNear;
float h11(float p){ p = fract(p * .1031); p *= p + 33.33; p *= p + p; return fract(p); }
vec4 swarmTexel(float form, int k){
  int i = gl_InstanceID;
  return texelFetch(uData, ivec2((i % 256) * 4 + k, i / 256 + int(form) * int(uRows)), 0);
}
vec3 qrot(vec4 q, vec3 v){ return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
vec4 qmul(vec4 a, vec4 b){ return vec4(a.w * b.xyz + b.w * a.xyz + cross(a.xyz, b.xyz), a.w * b.w - dot(a.xyz, b.xyz)); }
void rig(float form, inout vec4 p, inout vec4 s, inout vec4 q, float lift){
  if (form > .5) return;
  p.xyz = (uRig * vec4(p.xyz + vec3(0., lift * uRigOpen, 0.), 1.)).xyz; s.xyz *= uRigS; q = qmul(uRigQ, q);
}
void swarm(out vec3 P, out vec3 N, vec3 n0){
  vec4 a0 = swarmTexel(uFrom,0), a1 = swarmTexel(uFrom,1), a2 = swarmTexel(uFrom,2), a3 = swarmTexel(uFrom,3);
  vec4 b0 = swarmTexel(uTo,0), b1 = swarmTexel(uTo,1), b2 = swarmTexel(uTo,2), b3 = swarmTexel(uTo,3);
  rig(uFrom, a0, a1, a2, a3.w); rig(uTo, b0, b1, b2, b3.w);
  float id = float(gl_InstanceID), s = h11(id + 1.7);
  float t = clamp(uMix * (1. + uStagger) - b0.w * uStagger, 0., 1.);
  float e = t * t * t * (t * (t * 6. - 15.) + 10.);
  float air = sin(3.14159265 * e);
  // Le flux : départ, point de passage, arrivée. Les pièces suivent la même veine, chacune sur son fil.
  vec3 line = mix(a0.xyz, b0.xyz, e), stream = mix(mix(a0.xyz, uVia.xyz, e), mix(uVia.xyz, b0.xyz, e), e);
  vec3 pos = mix(line, stream, uVia.w);
  float turn = id * 2.399963 + e * 5.; float rad = sqrt(s);
  vec3 dir = vec3(cos(turn) * rad, sin(turn) * rad, h11(id + 9.3) - .5);
  pos += dir * air * uArc;
  vec3 away = pos - cameraPosition; float dist = length(away);
  pos += away / max(dist, .001) * max(0., 7. - dist) * air;
  vec3 scale = mix(a1.xyz, b1.xyz, e) * (1. - uShrink * air);
  vec4 q2 = dot(a2, b2) < 0. ? -b2 : b2;
  vec4 q = normalize(mix(a2, q2, e));
  // Ouverture : les composants descendent se poser sur la carte.
  if (uIntro < 1.) {
    float k = clamp(uIntro * 2.1 - a0.w * 1.1, 0., 1.); k = 1. - pow(1. - k, 4.);
    pos += qrot(uRigQ, vec3(0., 3.5 + s * 5., 0.)) * (1. - k);
    scale *= smoothstep(0., .3, k);
  }
  vec3 half_ = scale * .5;
  float bevel = min(.045, min(half_.x, min(half_.y, half_.z)) * .55);
  vec3 local = aCorner * half_ - aCorner * (vec3(1.) - aInset) * bevel;
  P = pos + qrot(q, local);
  N = qrot(q, n0);
  #ifdef SWARM_MIRROR
  P.y = 2. * uMirrorY - P.y; N = vec3(-N.x, N.y, -N.z); // three inverse la normale en BackSide
  #endif
  vLocal = local; vHalf = half_; vFace = n0; vSeed = s; vW3 = P;
  vMat = vec4(mix(a3.x, b3.x, e), mix(a1.w, b1.w, e), mix(a3.y, b3.y, e), mix(a3.z, b3.z, e));
  vNear = uFocus.w * (1. - smoothstep(uFocusR * .45, uFocusR, distance(pos, uFocus.xyz)));
}
`;

const FRAGMENT = /* glsl */ `
uniform float uLed, uTime; uniform vec3 uAccent, uIce; uniform vec4 uCarrier;
varying vec3 vLocal, vHalf, vFace, vW3; varying vec4 vMat; varying float vSeed, vNear;
${NOISE}${BUMP}${HAZE_PARS}`;

/** Une face usinée : nuance, brossage dans le sens de la longueur, filet périphérique sur les grandes pièces. */
const SURFACE = /* glsl */ `
vec3 an = abs(vFace);
vec2 fuv, fh2;
if (an.y > an.x && an.y > an.z) { fuv = vLocal.xz; fh2 = vHalf.xz; }
else if (an.x > an.z) { fuv = vLocal.zy; fh2 = vHalf.zy; }
else { fuv = vLocal.xy; fh2 = vHalf.xy; }
float flatFace = step(.96, max(an.x, max(an.y, an.z)));
float px = max(fwidth(fuv.x), fwidth(fuv.y)) + 1e-5;
float edge = min(fh2.x - abs(fuv.x), fh2.y - abs(fuv.y)), mn = min(fh2.x, fh2.y);
bool wide = fh2.x > fh2.y; float along = wide ? fuv.x : fuv.y, across = wide ? fuv.y : fuv.x, la = wide ? fh2.x : fh2.y, sh = wide ? fh2.y : fh2.x;
float plain = smoothstep(1.04, 1.14, vMat.x); // un ton au-delà de 1 demande une face parfaitement lisse
float detail = flatFace * (1. - smoothstep(.02, .08, px)) * (1. - plain);
float cut = (1. - smoothstep(.01, .01 + px * 1.5, abs(edge - .12))) * step(.55, mn) * detail;
float cloud = n3(vW3 * .4 + vSeed * 9.) - .5;
float streak = (n1(across * 60. + vSeed * 311.) - .5) * (1. - smoothstep(.006, .04, px)) * flatFace;
float tone = clamp(vMat.x + (vSeed - .5) * .05 * step(vMat.x, .9), 0., 1.);
float ceramic = smoothstep(.86, .96, vMat.x) * step(vMat.y, .5), blue = clamp(vMat.z, 0., 1.);
`;

export function createSwarmMaterial(uniforms: SwarmUniforms, mirrorY?: { value: number }) {
  const material = new THREE.MeshStandardMaterial({ metalness: 1, roughness: 0.3, side: mirrorY ? THREE.BackSide : THREE.FrontSide });
  if (mirrorY) material.defines = { ...material.defines, SWARM_MIRROR: 1 };
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms, mirrorY ? { uMirrorY: mirrorY } : {});
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${COMMON}`)
      .replace('#include <beginnormal_vertex>', 'vec3 swarmP, objectNormal; swarm(swarmP, objectNormal, normal);')
      .replace('#include <begin_vertex>', 'vec3 transformed = swarmP;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${FRAGMENT}`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\n${NEAR_FADE}`)
      .replace('#include <color_fragment>', `${SURFACE}
        vec3 alloy = mix(vec3(.014,.016,.02), vec3(.62,.635,.66), pow(tone, 1.5));
        vec3 albedo = mix(alloy, vec3(.74,.76,.78), ceramic);
        albedo = mix(albedo, uAccent * .5, blue);
        diffuseColor.rgb = albedo * (1. - .7 * cut) * (1. + streak * .16 + cloud * .14);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(vMat.w + .04 + streak * .16 + cloud * .12 + cut * .3, .1, 1.);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = mix(1. - .3 * (1. - tone), 0., max(ceramic, blue * .9));')
      .replace('#include <emissivemap_fragment>', `
        totalEmissiveRadiance += mix(uIce, vec3(1.), .25) * max(0., vMat.y - 1.) * 1.3 * uLed;
        // Une diode par pièce équipée, discrète et nette
        float on = step(.001, vMat.y) * step(vMat.y, 1.) * step(.05, sh) * flatFace;
        float r = min(.024, sh * .2); vec2 q = abs(vec2(along, across) - vec2(la - .2, 0.));
        float dot1 = 1. - smoothstep(r, r + px * 1.4, max(q.x * 1.4, q.y));
        float vis = 1. - smoothstep(.02, .07, px);
        totalEmissiveRadiance += on * uLed * (vis * mix(uIce, uAccent, step(.6, vSeed)) * dot1 * 2.4 + (1. - vis) * uIce * .03 * vMat.y);
        float edgeF = pow(1. - abs(dot(normalize(vViewPosition), normal)), 2.);
        totalEmissiveRadiance += vNear * (uAccent * (.10 + .5 * edgeF) + uIce * .12 * edgeF);
        vec3 cd = vW3 - uCarrier.xyz; totalEmissiveRadiance += uCarrier.w * exp(-dot(cd, cd) * .12) * mix(uAccent, uIce, .4) * (.12 + albedo);`)
      .replace('#include <fog_fragment>', HAZE);
  };
  material.customProgramCacheKey = () => `swarm-${mirrorY ? 'mirror' : 'main'}`;
  return material;
}

export function createSwarmDepthMaterial(uniforms: SwarmUniforms) {
  const material = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${COMMON}`)
      .replace('#include <begin_vertex>', 'vec3 transformed, swarmN; swarm(transformed, swarmN, normal);');
  };
  material.customProgramCacheKey = () => 'swarm-depth';
  return material;
}

/**
 * Boîte chanfreinée à 24 sommets : 6 faces, 12 arêtes, 8 coins. Le chanfrein garde la même
 * épaisseur quelle que soit l'échelle du bloc, et les normales interpolées accrochent la lumière.
 */
export function createBlockGeometry(count: number, bevelled: boolean) {
  const corner: number[] = [], inset: number[] = [], normal: number[] = [], index: number[] = [];
  const id = new Map<string, number>();
  const signs = [-1, 1];
  for (let a = 0; a < 3; a++) for (const s of signs) for (const u of signs) for (const v of signs) {
    const c = [0, 0, 0]; c[a] = s; c[(a + 1) % 3] = u; c[(a + 2) % 3] = v;
    id.set(`${a}|${c}`, corner.length / 3);
    corner.push(...c);
    for (let k = 0; k < 3; k++) { inset.push(k === a || !bevelled ? 1 : 0); normal.push(k === a ? s : 0); }
  }
  const at = (a: number, c: number[]) => id.get(`${a}|${c}`)!;
  const P = (i: number) => new THREE.Vector3(...[0, 1, 2].map((k) => corner[i * 3 + k] * (0.5 - (1 - inset[i * 3 + k]) * 0.1)) as [number, number, number]);
  const tri = (i: number, j: number, k: number) => {
    const [p, q, r] = [P(i), P(j), P(k)];
    const n = q.clone().sub(p).cross(r.clone().sub(p));
    if (n.dot(p.add(q).add(r)) >= 0) index.push(i, j, k); else index.push(i, k, j);
  };
  for (let a = 0; a < 3; a++) for (const s of signs) {
    const f = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => { const c = [0, 0, 0]; c[a] = s; c[(a + 1) % 3] = u; c[(a + 2) % 3] = v; return at(a, c); });
    tri(f[0], f[1], f[2]); tri(f[0], f[2], f[3]);
  }
  if (bevelled) {
    for (let e = 0; e < 3; e++) for (const u of signs) for (const v of signs) {
      const a = (e + 1) % 3, b = (e + 2) % 3;
      const c0 = [0, 0, 0], c1 = [0, 0, 0];
      c0[e] = -1; c1[e] = 1; c0[a] = c1[a] = u; c0[b] = c1[b] = v;
      tri(at(a, c0), at(a, c1), at(b, c1)); tri(at(a, c0), at(b, c1), at(b, c0));
    }
    for (const x of signs) for (const y of signs) for (const z of signs) tri(at(0, [x, y, z]), at(1, [x, y, z]), at(2, [x, y, z]));
  }
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(corner.map((v) => v / 2), 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
  g.setAttribute('aCorner', new THREE.Float32BufferAttribute(corner, 3));
  g.setAttribute('aInset', new THREE.Float32BufferAttribute(inset, 3));
  g.setIndex(index);
  g.instanceCount = count;
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), Infinity);
  return g;
}
