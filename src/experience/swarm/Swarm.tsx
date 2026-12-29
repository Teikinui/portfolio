import { useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { Atelier } from '../atelier';
import { formationAt, rig as moduleRig, state } from '../director';
import type { Quality } from '../quality';
import { createBlockGeometry, createSwarmDepthMaterial, createSwarmMaterial, swarmUniforms } from './material';

export function Swarm({ quality, atelier }: { quality: Quality; atelier: Atelier }) {
  const rig = useMemo(() => {
    const blank = new THREE.DataTexture(new Float32Array(4), 1, 1, THREE.RGBAFormat, THREE.FloatType);
    const uniforms = swarmUniforms(blank, 1), geometry = createBlockGeometry(quality.blocks, quality.bevel), mirrorY = { value: 0 };
    const main = new THREE.Mesh(geometry, createSwarmMaterial(uniforms));
    main.customDepthMaterial = createSwarmDepthMaterial(uniforms);
    main.castShadow = main.receiveShadow = quality.shadows > 0;
    const mirror = new THREE.Mesh(geometry, createSwarmMaterial(uniforms, mirrorY));
    for (const m of [main, mirror]) { m.frustumCulled = false; m.matrixAutoUpdate = false; m.visible = false; }
    mirror.renderOrder = 1;
    return { texture: null as THREE.DataTexture | null, uniforms, geometry, main, mirror, mirrorY };
  }, [quality]);

  useEffect(() => () => {
    rig.texture?.dispose(); rig.geometry.dispose();
    (rig.main.material as THREE.Material).dispose(); (rig.mirror.material as THREE.Material).dispose();
  }, [rig]);

  useFrame(() => {
    if (!rig.texture) {
      const f = atelier.formations;
      if (!f) return;
      rig.texture = new THREE.DataTexture(f.data, f.width, f.height, THREE.RGBAFormat, THREE.FloatType);
      rig.texture.needsUpdate = true;
      rig.uniforms.uData.value = rig.texture; rig.uniforms.uRows.value = f.rows;
    }
    const u = rig.uniforms, f = formationAt(state.p, state.portrait);
    u.uFrom.value = f.from; u.uTo.value = f.to; u.uMix.value = f.mix;
    u.uArc.value = f.arc; u.uStagger.value = f.stagger; u.uShrink.value = f.shrink; u.uVia.value.set(...f.via);
    u.uIntro.value = state.intro;
    u.uRig.value.copy(moduleRig.matrix); u.uRigQ.value.set(moduleRig.q.x, moduleRig.q.y, moduleRig.q.z, moduleRig.q.w); u.uRigS.value = moduleRig.s; u.uRigOpen.value = moduleRig.open;
    rig.mirrorY.value = state.floorY;
    rig.main.visible = state.warm < 2;
    rig.mirror.visible = quality.mirror && (state.warm === 1 || (!state.warm && state.floorOn > 0.01));
  }, -1);

  return (
    <>
      <primitive object={rig.main} />
      <primitive object={rig.mirror} />
    </>
  );
}
