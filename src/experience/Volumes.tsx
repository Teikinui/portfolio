/** Ce qui n'est ni usiné ni tracé : le faisceau de la scène, le plateau du circuit, la requête, les écrans de Job Board. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { at } from './chapters';
import paris from './data/paris.json';
import { pose, requestAt, state } from './director';
import { preheat } from './preheat';
import { ramp } from './ramp';
import { W, type V3 } from './world';

const STAGE_BEAM: V3 = [W.stage[0], W.stage[1] + 17.4, W.stage[2]];
const CAMPUS: V3 = [W.paris[0] + paris.campus[0] * W.mapScale, W.paris[1] + 20.8, W.paris[2] + paris.campus[1] * W.mapScale];
function useBeam() {
  return useMemo(() => {
    const uniforms = { uOn: { value: 0 }, uTime: { value: 0 }, uColor: { value: new THREE.Color('#cfe4ff') } };
    const material = new THREE.ShaderMaterial({
      uniforms, transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, blending: THREE.AdditiveBlending,
      vertexShader: 'varying vec2 vUv; varying vec3 vN, vV; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position,1.); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
      fragmentShader: /* glsl */ `
        uniform float uOn, uTime; uniform vec3 uColor; varying vec2 vUv; varying vec3 vN, vV;
        void main(){
          float soft = pow(clamp(abs(dot(normalize(vN + 1e-5), normalize(vV + 1e-5))), 1e-4, 1.), 2.2);
          float fall = pow(clamp(vUv.y, 1e-4, 1.), 1.5) * .8 + .06;
          float grain = .88 + .12 * sin(vUv.x * 60. + uTime * .2) * sin(vUv.x * 23. - uTime * .13);
          gl_FragColor = vec4(uColor * soft * fall * grain * uOn * .2, 1.);
        }`,
    });
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 8.6, 34, 64, 1, true), material);
    mesh.position.set(W.stage[0], W.stage[1] + 17.4, W.stage[2]); mesh.renderOrder = 13;
    return { mesh, uniforms };
  }, []);
}

/** Le plateau du circuit, sous les pistes. */
function useBoard() {
  return useMemo(() => {
    const material = new THREE.MeshStandardMaterial({ color: '#06090d', metalness: 0.2, roughness: 0.7, transparent: true });
    // Le sol se dissout dans l'horizon : il n'a jamais de bord visible.
    material.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vFar;').replace('#include <project_vertex>', '#include <project_vertex>\nvFar = mvPosition.xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vFar;').replace('#include <opaque_fragment>', 'diffuseColor.a *= 1. - smoothstep(70., 215., length(vFar));\n#include <opaque_fragment>');
    };
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1100, 900).rotateX(-Math.PI / 2), material);
    mesh.position.set(660, W.board.y - 0.06, W.board.z); mesh.receiveShadow = true; mesh.renderOrder = -1;
    return { mesh, material };
  }, []);
}

function usePacket() {
  return useMemo(() => {
    const material = new THREE.MeshBasicMaterial({ color: new THREE.Color('#a8d8ff').multiplyScalar(3.4), toneMapped: false });
    const mesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 1.3, 6, 12), material), light = new THREE.PointLight('#4d9bff', 0, 26, 1.8);
    mesh.frustumCulled = false;
    return { mesh, light, prev: new THREE.Vector3(), up: new THREE.Vector3(0, 1, 0), dir: new THREE.Vector3() };
  }, []);
}

/** De vraies captures de l'application. L'image du milieu défile avec la page. */
const SHOTS: { src: string; at: V3; w: number; h: number; ry: number; delay: number }[] = [
  { src: './projects/jobboard-annonces.webp', at: [-1.7, 1.2, 0], w: 13.8, h: 8.625, ry: 0.05, delay: 0 },
  { src: './projects/jobboard-admin.webp', at: [11.2, 3.7, 1.2], w: 8.8, h: 5.5, ry: -0.3, delay: 0.25 },
  { src: './projects/jobboard-compte.webp', at: [11.2, -2.9, 2], w: 8.8, h: 5.5, ry: -0.3, delay: 0.4 },
];
function useScreens() {
  return useMemo(() => {
    const root = new THREE.Group(); root.position.set(...W.jobboard);
    const items = SHOTS.map((s) => {
      const g = new THREE.Group(); g.position.set(...s.at); g.rotation.y = s.ry;
      const glass = new THREE.MeshBasicMaterial({ color: '#0b0e13' }), frame = new THREE.MeshStandardMaterial({ color: '#c9ced4', metalness: 1, roughness: 0.3 }), bezel = new THREE.MeshStandardMaterial({ color: '#07090c', metalness: 0.2, roughness: 0.3 });
      const body = new THREE.Mesh(new THREE.BoxGeometry(s.w + 0.5, s.h + 0.5, 0.34), frame), black = new THREE.Mesh(new THREE.BoxGeometry(s.w + 0.34, s.h + 0.34, 0.06), bezel), face = new THREE.Mesh(new THREE.PlaneGeometry(s.w, s.h), glass);
      const neck = new THREE.Mesh(new THREE.BoxGeometry(0.5, 13, 0.3), frame);
      black.position.z = 0.17; face.position.z = 0.215; neck.position.set(0, -s.h / 2 - 6.4, -0.1); body.castShadow = true; g.add(body, black, face, neck);
      for (const m of [body, black, face, neck]) m.frustumCulled = false; root.add(g);
      return { ...s, g, glass, y: s.at[1], z: s.at[2] };
    });
    root.visible = false;
    return { root, items, asked: false };
  }, []);
}

export function Volumes() {
  const beam = useBeam(), board = useBoard(), packet = usePacket(), screens = useScreens();
  const calm = useRef(0);
  useEffect(() => () => screens.items.forEach((s) => s.glass.map?.dispose()), [screens]);

  useFrame(({ clock, gl }) => {
    const t = clock.elapsedTime, warm = state.warm === 1, held = state.warm > 1, p = state.p;
    beam.mesh.visible = warm || (!held && state.beam > 0.004);
    // Le même faisceau désigne l'estrade, puis le campus sur la carte
    const far = p > at('gouv', 0.5); beam.mesh.position.set(...(far ? CAMPUS : STAGE_BEAM)); beam.mesh.scale.set(far ? 0.52 : 1, far ? 1.2 : 1, far ? 0.52 : 1);
    beam.uniforms.uOn.value = state.beam; beam.uniforms.uTime.value = t;

    const seen = ramp([[at('bts', -0.8), 0], [at('bts', -0.3), 1]], p);
    board.mesh.visible = warm || (!held && seen > 0.004); board.material.opacity = seen * ramp([[at('contact', -0.4), 1], [at('contact', 0.3), 0.4]], p); board.material.roughness = ramp([[at('paris', 0.5), 0.7], [at('contact', -0.3), 1]], p); board.material.metalness = ramp([[at('paris', 0.5), 0.2], [at('contact', -0.3), 0]], p);

    const r = requestAt(p, pose.pos[2]);
    packet.mesh.visible = warm || (!held && !!r); packet.light.intensity = r ? 130 * Math.max(0, r.on) : 0; state.carrierOn = r ? Math.max(0, r.on) * 0.55 : 0;
    if (r) {
      packet.dir.copy(r.at).sub(packet.prev);
      if (packet.dir.lengthSq() > 1e-5) packet.mesh.quaternion.setFromUnitVectors(packet.up, packet.dir.normalize());
      packet.prev.copy(r.at); packet.mesh.position.copy(r.at); packet.light.position.copy(r.at); packet.mesh.scale.setScalar(r.on);
      Object.assign(state.carrier, { x: r.at.x, y: r.at.y, z: r.at.z });
    }

    // Les captures se chargent après l'ouverture, pour ne rien retarder
    calm.current += state.warm ? 0 : 1;
    if (!screens.asked && (calm.current > 150 || p > at('homelab', -0.9))) {
      screens.asked = true; const loader = new THREE.TextureLoader(); let left = screens.items.length;
      for (const s of screens.items) loader.load(s.src, (tex) => { tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; gl.initTexture(tex); s.glass.map = tex; s.glass.color.set('#f2f2f2'); s.glass.needsUpdate = true; if (!--left) preheat(screens.root); });
    }
    screens.root.visible = !held && (p > at('jobboard', -0.8) && p < at('memoire', -0.2));
    if (screens.root.visible) for (const s of screens.items) { const k = ramp([[at('jobboard', -0.62 + s.delay * 0.5), 0], [at('jobboard', -0.1 + s.delay * 0.4), 1]], p); s.g.position.y = s.y - (1 - k) * 16; s.g.rotation.y = s.ry + (1 - k) * 0.7 * Math.sign(s.ry || 1); }
  }, -1);

  return (
    <>
      <primitive object={board.mesh} />
      <primitive object={beam.mesh} />
      <primitive object={packet.mesh} />
      <primitive object={packet.light} />
      <primitive object={screens.root} />
    </>
  );
}
