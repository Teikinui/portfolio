/** Matières physiques de la scène : un seul programme pour tous les objets usinés, un pour le verre fumé. */
import * as THREE from 'three';

/** Réglages communs à toute la matière, mis à jour une fois par image. */
export const LOOK = {
  uTime: { value: 0 },
  uLed: { value: 1 },
  /** lumière diffusée par la brume, du côté du contre-jour (repère caméra) */
  uHaze: { value: new THREE.Color() },
  uHazeDir: { value: new THREE.Vector3(0, 0, -1) },
  uFocus: { value: new THREE.Vector4(0, 0, 0, 0) },
  uFocusR: { value: 6 },
  uCarrier: { value: new THREE.Vector4(0, 0, 0, 0) },
  /** onde de lumière au sol : centre (x, z), rayon, intensité */
  uSweep: { value: new THREE.Vector4(0, 0, 0, 0) },
  uIce: { value: new THREE.Color('#a8d8ff') },
  uAccent: { value: new THREE.Color('#0066ff') },
};

/** Bruits, relief dérivé et brume : partagés avec la matière instanciée. */
export const NOISE = /* glsl */ `
float n1h(float p){ p = fract(p * .1031); p *= p + 33.33; p *= p + p; return fract(p); }
float n1(float x){ float i = floor(x), f = fract(x); f = f*f*(3.-2.*f); return mix(n1h(i), n1h(i + 1.), f); }
float n3h(vec3 p){ p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f);
  return mix(mix(mix(n3h(i), n3h(i+vec3(1,0,0)), f.x), mix(n3h(i+vec3(0,1,0)), n3h(i+vec3(1,1,0)), f.x), f.y),
             mix(mix(n3h(i+vec3(0,0,1)), n3h(i+vec3(1,0,1)), f.x), mix(n3h(i+vec3(0,1,1)), n3h(i+vec3(1,1,1)), f.x), f.y), f.z); }
`;
export const BUMP = /* glsl */ `
vec3 bumped(vec3 n, vec3 p, float h, float face){
  vec3 dx = dFdx(p), dy = dFdy(p); float hx = dFdx(h), hy = dFdy(h);
  vec3 r1 = cross(dy, n), r2 = cross(n, dx); float det = dot(dx, r1) * face;
  return normalize(abs(det) * n - sign(det) * (hx * r1 + hy * r2));
}`;
export const HAZE_PARS = /* glsl */ `uniform vec3 uHaze; uniform vec3 uHazeDir;`;
export const HAZE = /* glsl */ `
#ifdef USE_FOG
  float hazeF = 1. - exp(-fogDensity * fogDensity * vFogDepth * vFogDepth);
  float hazeL = pow(max(0., dot(normalize(-vViewPosition), uHazeDir)), 5.);
  gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor + uHaze * hazeL, hazeF);
#endif
  // Un seul pixel invalide, étalé par le halo, suffirait à noircir toute l'image
  gl_FragColor = clamp(gl_FragColor, 0., 200.);`;
/** L'onde : un front net, une traîne douce derrière lui. */
export const SWEEP = /* glsl */ `
uniform vec4 uSweep;
float sweep(vec3 p){ float d = distance(p.xz, uSweep.xy) - uSweep.z; return uSweep.w * (d > 0. ? exp(-d * d * 6.) : exp(d * .55)); }`;
/** Ce qui frôle l'objectif se dissout au lieu d'être coupé net. */
export const NEAR_FADE = /* glsl */ `
if (vViewPosition.z < 2.2 && fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) > smoothstep(.5, 2.2, vViewPosition.z)) discard;`;

/** uWave : les exemplaires d'une rangée se montent l'un après l'autre (z de départ, z d'arrivée, étalement). */
export type HardwareUniforms = { uWave: { value: THREE.Vector3 }; uK: { value: number }; uOpen: { value: number }; uParts: { value: THREE.DataTexture }; uPrint: { value: THREE.Texture }; uGlow: { value: number } };
const blank = (() => { const t = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); t.needsUpdate = true; return t; })();
export const hardwareUniforms = (parts: THREE.DataTexture, print?: THREE.Texture): HardwareUniforms => ({
  uWave: { value: new THREE.Vector3() }, uK: { value: 1 }, uOpen: { value: 0 }, uParts: { value: parts }, uPrint: { value: print ?? blank }, uGlow: { value: 1 },
});

const VERTEX = /* glsl */ `
uniform highp sampler2D uParts; uniform float uK, uOpen; uniform vec3 uWave;
attribute vec4 aCol, aSurf; attribute float aPart;
varying vec3 vObj, vObjN, vW3; varying vec4 vCol, vSurf; varying vec2 vPrint; varying float vAlive, vSeed;
vec4 partTexel(int k){ int i = int(aPart + .5); return texelFetch(uParts, ivec2((i % 64) * 4 + k, i / 64), 0); }
vec3 spin(vec3 v, vec3 axis, float a){ float l = length(axis); if (l < 1e-4) return v; vec3 k = axis / l; float t = l * a, c = cos(t), s = sin(t); return v * c + cross(k, v) * s + k * dot(k, v) * (1. - c); }
float settle(float t){ return t * t * t * (t * (t * 6. - 15.) + 10.); }
void machine(out vec3 P, out vec3 N, vec3 p0, vec3 n0){
  vec4 a = partTexel(0), b = partTexel(1), c = partTexel(2), d = partTexel(3);
  float K = uK;
  #ifdef USE_INSTANCING
  if (uWave.z > 0.) K = clamp(uK * (1. + uWave.z) - uWave.z * clamp((instanceMatrix[3].z - uWave.x) / (uWave.y - uWave.x), 0., 1.), 0., 1.);
  #endif
  float e = settle(clamp(K * 2.4 - a.w * 1.4, 0., 1.)), o = settle(clamp(uOpen * 1.8 - d.w * .8, 0., 1.));
  vec3 q = spin((p0 - a.xyz) * mix(b.w, 1., e), c.xyz, 1. - e);
  P = a.xyz + q + b.xyz * (1. - e) + d.xyz * o;
  N = spin(n0, c.xyz, 1. - e);
  vAlive = smoothstep(.8, 1., e) * step(1e-4, K);
}`;

const SURFACE = /* glsl */ `
int pat = int(vCol.w * 255. + .5);
vec3 oN = abs(normalize(vObjN)); vec3 oP = vObj;
vec2 fuv = oN.y > oN.x && oN.y > oN.z ? oP.xz : oN.x > oN.z ? oP.zy : oP.xy;
float px = max(fwidth(fuv.x), fwidth(fuv.y)) + 1e-5;
vec3 albedo = vCol.rgb * vCol.rgb; float metal = vSurf.x, rough = vSurf.y, relief = 0., glowAdd = 0.;
// Aucune surface n'est parfaitement uniforme : grandes nuances, puis traces de main
// (domaine tourné : la grille du bruit ne doit pas s'aligner sur les pièces)
const mat3 TURN = mat3(.36, .48, -.8, -.8, .6, 0., .48, .64, .6);
float cloud = n3(TURN * oP * .55 + vSeed * 17.) - .5, smudge = n3(TURN * oP * 2.6 + vSeed * 31.) + n3(oP * TURN * 5.3 + 7.) - 1.;
rough += cloud * .08 + smudge * .022;
albedo *= 1. + cloud * .1;
if (pat == 1) { float g = n3(oP * 46.) - .5; float f = 1. - smoothstep(.004, .02, px); rough += g * .12 * f; albedo *= 1. + g * .1 * f; }
else if (pat >= 2 && pat <= 4) {
  vec2 c = pat == 2 ? oP.yz : pat == 3 ? oP.xz : oP.xy; float l = pat == 2 ? oP.x : pat == 3 ? oP.y : oP.z;
  float s = n1((c.x + c.y * 1.37) * 64. + n1(l * .7) * .5) - .5, s2 = n1((c.x + c.y * 1.37) * 17. + 9.) - .5;
  float f = 1. - smoothstep(.008, .045, px); rough += (s * .16 + s2 * .08) * f; albedo *= 1. + (s * .16 + s2 * .08) * f; relief = s * .0035 * f;
}
else if (pat == 5) {
  vec3 pr = texture2D(uPrint, vPrint).rgb;
  albedo = mix(albedo, vec3(.012, .06, .13), pr.r * .85); rough = mix(rough, .3, pr.r * .5);
  float au = smoothstep(.3, .7, pr.g); albedo = mix(albedo, vec3(.74, .62, .44), au); metal = mix(metal, 1., au); rough = mix(rough, .26, au);
  albedo = mix(albedo, vec3(.62, .68, .74), pr.b * .8); metal *= 1. - pr.b;
  relief = (pr.r * .5 + pr.g) * .012 * (1. - smoothstep(.01, .06, px));
}
else if (pat == 6) {
  vec2 g = fuv * vec2(5.2, 6.); g.x += step(1., mod(floor(g.y), 2.)) * .5; float d = length((fract(g) - .5) * vec2(1., .9)), w = px * 6.;
  float hole = 1. - smoothstep(.33 - w, .33 + w, d); hole = mix(hole, .33, smoothstep(.05, .14, px));
  albedo *= 1. - hole * .96; metal *= 1. - hole * .8; rough = mix(rough, .95, hole);
}
else if (pat == 7) { float r = length(oP.xz) ; float f = 1. - smoothstep(.006, .03, px); relief = sin(r * 120.) * .0016 * f; rough += sin(r * 120.) * .03 * f; }
else if (pat == 8) { float l = oN.x > oN.z ? oP.z : oP.x; float f = 1. - smoothstep(.03, .14, px); float s = sin(l * 17.); relief = smoothstep(-.35, .35, s) * .06 * f; albedo *= 1. - .25 * (1. - smoothstep(-.6, .1, s)) * f; }
else if (pat == 9) { rough += (n3(oP * 30.) - .5) * .14; }
else if (pat == 10) { albedo = texture2D(uPrint, vPrint).rgb; }
diffuseColor.rgb = albedo;`;

const pars = `#include <common>\nvarying vec3 vObj, vObjN, vW3; varying vec4 vCol, vSurf; varying vec2 vPrint; varying float vAlive, vSeed;
uniform sampler2D uPrint; uniform float uLed, uTime, uGlow, uFocusR; uniform vec3 uIce, uAccent; uniform vec4 uFocus, uCarrier;\n${NOISE}${BUMP}${HAZE_PARS}${SWEEP}`;

function vertex(shader: THREE.WebGLProgramParametersWithUniforms) {
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', `#include <common>\n${VERTEX}`)
    .replace('#include <beginnormal_vertex>', 'vec3 mP, objectNormal; machine(mP, objectNormal, position, normal);')
    .replace('#include <begin_vertex>', `vec3 transformed = mP; vObj = position; vObjN = normal; vCol = aCol; vSurf = aSurf; vPrint = uv; vSeed = 0.;
      vec4 w3 = vec4(mP, 1.);
      #ifdef USE_INSTANCING
      vSeed = fract(dot(instanceMatrix[3].xyz, vec3(.137, .271, .193))); w3 = instanceMatrix * w3;
      #endif
      vW3 = (modelMatrix * w3).xyz;`);
}

export function createHardware(u: HardwareUniforms) {
  const m = new THREE.MeshStandardMaterial({ metalness: 1, roughness: 0.4 });
  m.defines = { ...m.defines, USE_UV: '' };
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, LOOK, u);
    vertex(shader);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', pars)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\n${NEAR_FADE}`)
      .replace('#include <color_fragment>', SURFACE)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(rough, .08, 1.);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = metal;')
      .replace('#include <normal_fragment_maps>', 'if (relief != 0.) normal = bumped(normal, -vViewPosition, relief, faceDirection);')
      .replace('#include <emissivemap_fragment>', `
        vec3 lamp = mix(mix(uIce, vec3(1.), .3), uAccent * 1.5, vSurf.w);
        totalEmissiveRadiance += lamp * vSurf.z * 4. * uLed * uGlow * vAlive;
        float pick = uFocus.w * (1. - smoothstep(uFocusR * .45, uFocusR, distance(vW3, uFocus.xyz)));
        float edgeF = pow(max(0., 1. - abs(dot(normalize(vViewPosition), normal))), 2.);
        totalEmissiveRadiance += pick * (uAccent * (.10 + .5 * edgeF) + uIce * .12 * edgeF);
        vec3 cd = vW3 - uCarrier.xyz; totalEmissiveRadiance += uCarrier.w * exp(-dot(cd, cd) * .12) * mix(uAccent, uIce, .4) * (.12 + albedo);
        if (uSweep.w > 0.) totalEmissiveRadiance += sweep(vW3) * (uAccent * .2 + uIce * 1.3 * edgeF);`)
      .replace('#include <fog_fragment>', HAZE);
  };
  m.customProgramCacheKey = () => 'hardware';
  return m;
}

export function createHardwareDepth(u: HardwareUniforms) {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, u);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${VERTEX}`)
      .replace('#include <begin_vertex>', 'vec3 transformed, mN; machine(transformed, mN, position, normal);');
  };
  m.customProgramCacheKey = () => 'hardware-depth';
  return m;
}

/**
 * Verre fumé : presque noir de face, il ne garde que ses reflets et la lumière qui sort par ses tranches.
 * Un matériau par face : avec DoubleSide, three réévalue le shader deux fois par objet et par image.
 */
export function createGlass(u: HardwareUniforms, side: typeof THREE.BackSide | typeof THREE.FrontSide) {
  const m = new THREE.MeshStandardMaterial({ metalness: 0, roughness: 0.06, transparent: true, depthWrite: false, side, envMapIntensity: 1.15 });
  m.blending = THREE.CustomBlending; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor;
  const uTint = { value: new THREE.Color('#0a141f') }, uBase = { value: 0.34 };
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, LOOK, u, { uTint, uBase });
    vertex(shader);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `${pars}\nuniform vec3 uTint; uniform float uBase;`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\n${NEAR_FADE}`)
      .replace('#include <color_fragment>', 'diffuseColor.rgb = vec3(0.);')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(vSurf.y + (n3(vObj * 2.1) - .5) * .05, .03, 1.);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = 0.;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += mix(uIce, uAccent * 1.4, vSurf.w) * vSurf.z * 2.4 * uLed * uGlow * vAlive;')
      .replace('#include <opaque_fragment>', `
        float fr = pow(max(0., 1. - abs(dot(normal, normalize(vViewPosition)))), 3.);
        float a = clamp(uBase + fr * .4, 0., .95) * (vCol.r * 2.);
        #ifdef USE_FOG
        float gf = exp(-fogDensity * fogDensity * vFogDepth * vFogDepth);
        #else
        float gf = 1.;
        #endif
        gl_FragColor = vec4((outgoingLight * (.55 + fr) + uTint * a) * gf, a * gf);`)
      .replace('#include <fog_fragment>', '');
  };
  m.customProgramCacheKey = () => 'glass';
  return m;
}
/** Pour le verre, la couleur code l'opacité relative (0,25 = normale) et la lumière de tranche passe par `emit`. */
export const GLASS = {
  pane: { c: [0.25, 0.25, 0.25] as [number, number, number], metal: 0, rough: 0.06 },
  frost: { c: [0.3, 0.3, 0.3] as [number, number, number], metal: 0, rough: 0.4 },
  thin: { c: [0.08, 0.08, 0.08] as [number, number, number], metal: 0, rough: 0.05 },
  edge: { c: [0.25, 0.25, 0.25] as [number, number, number], metal: 0, rough: 0.1, emit: 0.28, hue: 0.15 },
  core: { c: [0.11, 0.11, 0.11] as [number, number, number], metal: 0, rough: 0.16, emit: 0.05, hue: 0.7 },
};
