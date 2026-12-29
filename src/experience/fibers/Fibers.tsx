import { useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { at } from '../chapters';
import { state } from '../director';
import { preheat } from '../preheat';
import { live } from '../live';
import { ramp, type Keys } from '../ramp';
import { W } from '../world';
import { ribbonGeometry, ribbonMaterial, ribbonUniforms, type Line, type RibbonUniforms } from './ribbon';
import { agentLines, contourLines, descentLines, finalLines, gateLines, graphLines, homeLines, labLines, lineLines, mapLines, serverLines, sessionLines, towardLab, towardServers, traceLines, trunkLines, voyageLines, worldLines, zoneLines } from './layouts';

type Cue = { lines: () => Line[]; k: Keys; base: number; pulse: number; speed: number; session?: number; morph?: boolean; /** se trace pendant l'ouverture */ opening?: boolean };
const grow = (a: number, b: number, c?: number, d?: number): Keys => (c === undefined ? [[a, 0], [b, 1]] : [[a, 0], [b, 1], [c, 1], [d!, 0]]);
const CUES: Cue[] = [
  { lines: voyageLines, k: [[0, 0.62], [at('school', -0.3), 1], [at('school', -0.02), 1], [at('school', 0.3), 0]], base: 0.34, pulse: 0.07, speed: 14, opening: true },
  { lines: homeLines, k: [[0, 1], [at('school', -0.3), 1], [at('school', -0.1), 0]], base: 0.4, pulse: 0.03, speed: 3, opening: true },
  { lines: trunkLines, k: grow(at('award', 0.8), at('cloud', -0.2), at('cloud', -0.1), at('cloud', 0.35)), base: 0.3, pulse: 0.05, speed: 16 },
  { lines: zoneLines, k: grow(at('cloud', -0.3), at('cloud', 0.3), at('systems', -0.8), at('systems', -0.4)), base: 0.42, pulse: 0.09, speed: 7 },
  { lines: descentLines, k: grow(at('cloud', 0.9), at('systems', -0.1), at('security', 1), at('figure', -0.4)), base: 0.28, pulse: 0.06, speed: 14 },
  { lines: gateLines, k: grow(at('security', -0.4), at('security', 0.5), at('figure', -0.5), at('figure', -0.2)), base: 0.3, pulse: 0.09, speed: 13 },
  { lines: lineLines, k: grow(at('automation', -0.3), at('automation', 0.2), at('ai', -0.6), at('ai', -0.2)), base: 0.36, pulse: 0.1, speed: 11 },
  { lines: agentLines, k: grow(at('process', 0.9), at('ai', 0.2), at('homelab', -0.7), at('homelab', -0.3)), base: 0.36, pulse: 0.1, speed: 7 },
  { lines: towardLab, k: grow(at('ai', 0.9), at('homelab', -0.3), at('homelab', 0), at('homelab', 0.12)), base: 0.4, pulse: 0.08, speed: 14 },
  { lines: towardServers, k: grow(at('homelab', 0.94), at('ansible', -0.35), at('ansible', 0), at('ansible', 0.25)), base: 0.4, pulse: 0.08, speed: 14 },
  { lines: labLines, k: [[at('homelab', -0.3), 0], [at('homelab', 0.95), 1], [at('ansible', -0.5), 1], [at('ansible', -0.2), 0]], base: 0.4, pulse: 0.05, speed: 16 },
  { lines: serverLines, k: grow(at('ansible', -0.1), at('ansible', 0.7), at('jobboard', -0.8), at('jobboard', -0.5)), base: 0.36, pulse: 0.1, speed: 9 },
  { lines: graphLines, k: grow(at('memoire', -0.3), at('memoire', 0.3), at('certifications', -0.8), at('certifications', -0.4)), base: 0.4, pulse: 0.02, speed: 2 },
  ...[0, 1, 2].map((session): Cue => ({ lines: () => sessionLines(session), k: grow(at('memoire', 0), at('memoire', 0.3), at('certifications', -0.85), at('certifications', -0.5)), base: 0.6, pulse: 0.12, speed: 9, session })),
  { lines: contourLines, k: grow(at('bts', -0.7), at('bts', 0.15), at('gouv', 0), at('gouv', 0.4)), base: 0.6, pulse: 0.03, speed: 3, morph: true },
  { lines: traceLines, k: grow(at('bts', 0.7), at('gouv', 0.6), at('contact', -0.6), at('contact', -0.2)), base: 0.38, pulse: 0.05, speed: 12 },
  { lines: worldLines, k: grow(at('paris', -0.95), at('paris', 0.1), at('contact', -0.5), at('contact', 0)), base: 0.42, pulse: 0.08, speed: 12 },
  { lines: mapLines, k: grow(at('paris', -0.7), at('paris', 0.25)), base: 0.5, pulse: 0.05, speed: 8 },
  { lines: finalLines, k: grow(at('paris', 0.95), at('contact', 0.3)), base: 0.32, pulse: 0.07, speed: 12 },
];
const flat: Keys = [[at('bts', 0.94), 1], [at('edt', 0), 0.04]], circuit: Keys = [[at('bts', 0.9), 0], [at('edt', 0.1), 1]];

export function Fibers() {
  const rig = useMemo(() => {
    const shared = { uPixel: { value: 0.001 }, uTime: { value: 0 }, uFog: { value: new THREE.Vector4() }, uDay: { value: 0 } };
    return { shared, root: new THREE.Group(), groups: CUES.map((cue) => ({ cue, uniforms: ribbonUniforms(shared, cue), mesh: null as THREE.Mesh | null, select: cue.session === 0 ? 1 : 0, last: cue.k[cue.k.length - 1] })) };
  }, []);
  useEffect(() => () => rig.groups.forEach((g) => { g.mesh?.geometry.dispose(); (g.mesh?.material as THREE.Material | undefined)?.dispose(); }), [rig]);

  const mount = (g: (typeof rig.groups)[number], uniforms: RibbonUniforms) => {
    g.mesh = new THREE.Mesh(ribbonGeometry(g.cue.lines()), ribbonMaterial(uniforms, !!g.cue.morph));
    g.mesh.frustumCulled = false; g.mesh.matrixAutoUpdate = false; g.mesh.renderOrder = 10; g.mesh.visible = false; rig.root.add(g.mesh);
    if (state.warm === 0) preheat(g.mesh);
  };
  useFrame(({ camera, clock, scene, size: s }, dt) => {
    const cam = camera as THREE.PerspectiveCamera, { shared } = rig;
    shared.uPixel.value = (2 * Math.tan((cam.fov * Math.PI) / 360)) / s.height / 1.6;
    shared.uTime.value = clock.elapsedTime; shared.uDay.value = state.day;
    const fog = scene.fog as THREE.FogExp2 | null;
    if (fog) shared.uFog.value.set(fog.color.r, fog.color.g, fog.color.b, fog.density * 0.8);
    let budget = 1;
    for (const g of rig.groups) {
      const k = ramp(g.cue.k, state.p), on = k > 0.001 && state.p >= g.cue.k[0][0];
      if (!g.mesh) { if (!on && (state.warm > 0 ? !g.cue.morph && g !== rig.groups[0] : budget-- <= 0)) continue; mount(g, g.uniforms); }
      if (g.cue.session !== undefined) { g.select += ((live.session === g.cue.session ? 1 : 0) - g.select) * (1 - Math.exp(-dt * 5)); }
      const reveal = k * (g.cue.session === undefined ? 1 : g.select) * (g.cue.opening ? state.intro : 1);
      g.mesh!.visible = state.warm === 1 || (!state.warm && on && reveal > 0.004);
      g.uniforms.uReveal.value = reveal;
      if (g.cue.morph) { g.uniforms.uMorph.value = ramp(circuit, state.p); g.uniforms.uFlat.value = ramp(flat, state.p); g.uniforms.uBaseY.value = W.island[1]; }
    }
  }, -1);

  return <primitive object={rig.root} />;
}
