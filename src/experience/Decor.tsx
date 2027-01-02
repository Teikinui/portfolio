/** Les décors : chaque objet usiné n'existe à l'écran que pendant sa scène. */
import { useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { Atelier } from './atelier';
import { state } from './director';
import { createGlass, createHardware, createHardwareDepth, hardwareUniforms, type HardwareUniforms } from './kit/hardware';
import { medalPrint, plaquePrint } from './kit/print';
import { hydrate } from './kit/sculpt';
import { preheat } from './preheat';
import type { Quality } from './quality';
import { ramp } from './ramp';
import type { ModelId } from './sets';
import { STAGE, type Cue } from './stage';

type Live = { cue: Cue; root: THREE.Group; mirror: THREE.Group | null; uniforms: HardwareUniforms[]; free(): void };

export function Decor({ quality, atelier }: { quality: Quality; atelier: Atelier }) {
  const rig = useMemo(() => ({ root: new THREE.Group(), live: new Map<ModelId, Live>(), prints: new Map<string, THREE.Texture>() }), []);
  useEffect(() => () => { rig.live.forEach((l) => l.free()); rig.prints.forEach((t) => t.dispose()); rig.live.clear(); rig.root.clear(); }, [rig]);

  const mount = useMemo(() => {
    const print = (id: Cue['print']) => {
      if (!id) return undefined;
      let t = rig.prints.get(id);
      if (!t) rig.prints.set(id, (t = id === 'medal' ? medalPrint(1024) : plaquePrint(2048)));
      return t;
    };
    return (id: ModelId) => {
      const data = atelier.models.get(id), cue = STAGE[id];
      if (!data) return;
      const root = new THREE.Group(), uniforms: HardwareUniforms[] = [], trash: { dispose(): void }[] = [], meshes: THREE.Mesh[] = [];
      root.position.set(...cue.at); root.visible = false;
      const make = (geometry: THREE.BufferGeometry, material: THREE.Material) => {
        if (!data.instances) return new THREE.Mesh(geometry, material);
        const n = data.instances.length / 7, mesh = new THREE.InstancedMesh(geometry, material, n), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
        for (let i = 0; i < n; i++) { const [x, y, z, r, sx, sy, sz] = data.instances.subarray(i * 7, i * 7 + 7); mesh.setMatrixAt(i, m.compose(new THREE.Vector3(x, y, z), q.setFromEuler(cue.tilt ? e.set(...cue.tilt) : e.set(0, r, 0)), new THREE.Vector3(sx, sy, sz))); }
        return mesh;
      };
      for (const kind of ['solid', 'glass'] as const) {
        const raw = data[kind];
        if (!raw) continue;
        const h = hydrate(raw), u = hardwareUniforms(h.parts, print(cue.print));
        if (cue.wave) u.uWave.value.set(...cue.wave);
        uniforms.push(u); trash.push(h.geometry, h.parts);
        // Le verre se dessine en deux temps, l'arrière puis l'avant
        const materials = kind === 'solid' ? [createHardware(u)] : [createGlass(u, THREE.BackSide), createGlass(u, THREE.FrontSide)];
        for (const material of materials) {
          const mesh = make(h.geometry, material);
          mesh.frustumCulled = false; trash.push(material);
          if (kind === 'solid') {
            mesh.receiveShadow = quality.shadows > 0; mesh.castShadow = quality.shadows > 0 && cue.shadow !== false;
            if (mesh.castShadow) { const d = createHardwareDepth(u); mesh.customDepthMaterial = d; trash.push(d); }
          } else mesh.renderOrder = 9;
          root.add(mesh); meshes.push(mesh);
        }
      }
      let mirror: THREE.Group | null = null;
      if (cue.mirror !== undefined && quality.mirror) {
        mirror = new THREE.Group();
        const solid = meshes[0], twin = solid instanceof THREE.InstancedMesh ? new THREE.InstancedMesh(solid.geometry, solid.material, 0) : new THREE.Mesh(solid.geometry, solid.material);
        if (twin instanceof THREE.InstancedMesh && solid instanceof THREE.InstancedMesh) { twin.instanceMatrix = solid.instanceMatrix; twin.count = solid.count; }
        twin.frustumCulled = false; twin.renderOrder = 1; mirror.add(twin); mirror.scale.y = -1; mirror.position.set(cue.at[0], 2 * cue.mirror - cue.at[1], cue.at[2]);
        rig.root.add(mirror);
      }
      rig.root.add(root);
      rig.live.set(id, { cue, root, mirror, uniforms, free: () => trash.forEach((t) => t.dispose()) });
      atelier.models.delete(id);
      if (state.warm === 0) preheat(root, mirror);
    };
  }, [quality, atelier, rig]);

  useFrame(({ clock }) => {
    const p = state.p;
    // Une pièce livrée est montée tout de suite si sa scène approche, sinon une seule par image.
    // L'ouverture attend une première pièce : là où aucun décor n'est proche (Job Board), la première livrée fait l'affaire.
    let budget = 1;
    for (const id of atelier.models.keys()) { const { range, again } = STAGE[id], near = [range, again].some((r) => r && p > r[0] - 4 && p < r[1] + 1); if (near || (budget > 0 && (state.warm === 0 || !rig.live.size))) { mount(id); if (!near) budget--; } }
    for (const l of rig.live.values()) {
      const { cue } = l, on = state.warm === 1 || (!state.warm && [cue.range, cue.again].some((r) => r && p >= r[0] && p <= r[1]));
      l.root.visible = on;
      if (l.mirror) l.mirror.visible = on && (state.floorOn > 0.01 || state.warm === 1);
      if (!on) continue;
      const k = cue.live?.(p) ?? ramp(cue.k, p), o = cue.open ? ramp(cue.open, p) : 0;
      for (const u of l.uniforms) { u.uK.value = k; u.uOpen.value = o; u.uGlow.value = cue.glow ? ramp(cue.glow, p) : 1; }
      cue.move?.(l.root, p, clock.elapsedTime);
      if (l.mirror && cue.move) { l.mirror.position.set(l.root.position.x, 2 * cue.mirror! - l.root.position.y, l.root.position.z); l.mirror.rotation.set(-l.root.rotation.x, l.root.rotation.y, -l.root.rotation.z); }
    }
    state.mounted = rig.live.size;
  }, -1);

  return <primitive object={rig.root} />;
}
