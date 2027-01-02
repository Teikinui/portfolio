import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import { Bloom, EffectComposer, N8AO, ToneMapping } from '@react-three/postprocessing';
import { ToneMappingMode, type BloomEffect, type Effect, type EffectComposer as Composer, type Pass } from 'postprocessing';
import gsap from 'gsap';
import * as THREE from 'three';
import { anchorOf } from '../film/anchors';
import { shutter, visible } from '../film/engine';
import { openAtelier } from './atelier';
import { Atmosphere } from './Atmosphere';
import { Decor } from './Decor';
import { landing } from './chapters';
import { cameraAt, pose, state } from './director';
import { Fibers } from './fibers/Fibers';
import { Finish, Lens } from './Finish';
import { detectTier, pixelRatio, TIERS, type Quality } from './quality';
import { orderFrom } from './stage';
import { clearPreheat, compileFor, stage, strike } from './preheat';
import { Swarm } from './swarm/Swarm';
import { Volumes } from './Volumes';

const still = new URLSearchParams(location.search).has('still');
/** Mouvement réduit demandé, mais film choisi quand même : la caméra ne respire plus et ne suit plus le pointeur. */
const calm = still || matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Où le film va commencer : les décors de cet endroit se construisent d'abord. */
const startingPoint = () => state.p || Number(new URLSearchParams(location.search).get('p')) || landing(location.hash.slice(1)) || 0;

function CameraRig() {
  const pointer = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const look = useMemo(() => new THREE.Vector3(), []);
  const offset = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    if (calm || !matchMedia('(pointer: fine)').matches) return;
    const move = (e: PointerEvent) => { pointer.current.tx = (e.clientX / innerWidth) * 2 - 1; pointer.current.ty = (e.clientY / innerHeight) * 2 - 1; };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, []);

  useFrame(({ camera, size, clock }, dt) => {
    const cam = camera as THREE.PerspectiveCamera, aspect = size.width / size.height, portrait = aspect < 0.9;
    state.portrait = portrait;
    cameraAt(state.p, pose, portrait);
    const m = pointer.current, ease = 1 - Math.exp(-dt * 2.6);
    m.x += (m.tx - m.x) * ease; m.y += (m.ty - m.y) * ease;
    cam.position.set(...pose.pos); look.set(...pose.look);
    // Les initiales finales ne se lisent que d'un seul point : la caméra s'y tient
    const free = 1 - THREE.MathUtils.smoothstep(state.p, 97.4, 99.4) * 0.86, reach = Math.min(1.3, cam.position.distanceTo(look) * 0.018) * free;
    const t = calm ? 0 : clock.elapsedTime;
    // Respiration de la caméra et parallaxe du pointeur
    offset.set(m.x * reach + Math.sin(t * 0.21) * reach * 0.22, -m.y * reach * 0.6 + Math.cos(t * 0.17) * reach * 0.16, 0).applyQuaternion(cam.quaternion);
    cam.position.add(offset);
    cam.up.set(Math.sin(pose.roll), Math.cos(pose.roll), 0);
    cam.lookAt(look);
    // Champ horizontal minimal : en portrait, on élargit au lieu de couper la composition
    const half = Math.tan((pose.fov * Math.PI) / 360), need = portrait ? 0.92 : 1.62;
    cam.fov = (Math.atan(half * Math.max(1, Math.min(2.05, need / aspect))) * 360) / Math.PI;
    if (portrait) {
      // Téléphones courts : le bloc de contact occupe presque tout l'écran, les initiales se rangent au-dessus du titre
      const z = 1 + (size.width < 600 && aspect > 0.5 && aspect < 0.7 ? 0.42 * THREE.MathUtils.smoothstep(state.p, 94, 98.5) : 0);
      cam.setViewOffset(size.width, size.height, (size.width * (1 - z)) / 2, size.height * (0.15 + (z - 1) * 0.06), size.width * z, size.height * z);
    }
    else if (cam.view) cam.clearViewOffset();
    cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  }, -3);
  return null;
}

/** Le trait de rappel : il relie la compétence choisie à la pièce qu'elle désigne. */
function Leader() {
  const { camera, size } = useThree();
  const canvas = useMemo(() => document.querySelector<HTMLCanvasElement>('#leaders'), []);
  const p = useMemo(() => new THREE.Vector3(), []);
  const mem = useRef({ dirty: false, id: '', k: 0 });
  useFrame((_, dt) => {
    const g = canvas?.getContext('2d'), m = mem.current;
    if (!canvas || !g) return;
    let host: HTMLElement | null = null;
    if (size.width >= 900 && size.height >= 480) for (const id of visible) { host = document.querySelector<HTMLElement>(`[data-beat="${id}"] [data-anchor][data-current]`); if (host) break; }
    const anchor = host && anchorOf(host.dataset.anchor!);
    if (!host || !anchor) { if (m.dirty) { g.clearRect(0, 0, canvas.width, canvas.height); m.dirty = false; m.id = ''; m.k = 0; } return; }
    if (m.id !== host.dataset.anchor) { m.id = host.dataset.anchor!; m.k = 0; }
    m.k = still ? 1 : Math.min(1, m.k + dt * 2.6);
    const beat = host.closest<HTMLElement>('[data-beat]')!, show = (Number(beat.style.getPropertyValue('--in')) || 0) * (1 - (Number(beat.style.getPropertyValue('--out')) || 0));
    const d = Math.min(2, devicePixelRatio), w = Math.round(size.width * d), h = Math.round(size.height * d);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, size.width, size.height); m.dirty = true;
    p.set(...anchor.at).project(camera);
    if (p.z > 1 || show < 0.05) return;
    const r = host.getBoundingClientRect(), x = (p.x * 0.5 + 0.5) * size.width, y = (-p.y * 0.5 + 0.5) * size.height;
    // Le trait part de la fin de la ligne de texte : il ne barre pas les compétences voisines
    let edge = r.right;
    for (const b of host.closest('ul')?.querySelectorAll('[data-anchor]') ?? []) { const q = b.getBoundingClientRect(); if (Math.abs(q.top - r.top) < 4) edge = Math.max(edge, q.right); }
    if (x < edge + 30 || x > size.width - 10 || y < 60 || y > size.height - 20) return;
    const x0 = edge + 12, y0 = r.top + r.height / 2, elbow = Math.max(x0 + 20, x - Math.abs(y0 - y)), l1 = elbow - x0, l2 = Math.hypot(x - elbow, y - y0), len = (l1 + l2) * m.k * m.k * (3 - 2 * m.k), ink = state.day > 0.5 ? '11,13,17' : '168,216,255';
    g.strokeStyle = `rgba(${ink},${0.75 * show})`; g.lineWidth = 1.25; g.beginPath(); g.moveTo(x0, y0);
    g.lineTo(x0 + Math.min(l1, len), y0); if (len > l1) { const a = Math.min(1, (len - l1) / Math.max(1, l2)); g.lineTo(elbow + (x - elbow) * a, y0 + (y - y0) * a); } g.stroke();
    if (m.k > 0.97) { g.fillStyle = `rgba(${ink},${show})`; g.fillRect(x - 3.5, y - 3.5, 7, 7); g.strokeRect(x - 10.5, y - 10.5, 21, 21); }
  }, 2);
  return null;
}

/** Fige l'image affichée quand la navigation le demande : le saut suivant se fond dans elle. */
function Shutter() {
  const canvas = useMemo(() => document.querySelector<HTMLCanvasElement>('#shutter'), []);
  useFrame(({ gl }) => {
    const ask = shutter.request;
    if (!ask) return;
    shutter.request = null;
    if (!canvas) { ask(null); return; }
    const src = gl.domElement;
    canvas.width = src.width; canvas.height = src.height;
    canvas.getContext('2d')!.drawImage(src, 0, 0);
    ask(canvas);
  }, 3);
  return null;
}

function Post({ quality }: { quality: Quality }) {
  const bloom = useRef<BloomEffect>(null), finish = useRef<Effect>(null), lens = useRef<Effect>(null), composer = useRef<Composer>(null), pass = useRef<Pass | null>(null);
  useFrame(({ clock }) => {
    if (bloom.current) bloom.current.intensity = state.bloom;
    const u = finish.current?.uniforms;
    if (u) { u.get('uVignette')!.value = state.vignette; u.get('uSeed')!.value = still ? 0 : clock.elapsedTime % 7; }
    const l = lens.current;
    if (l) {
      pass.current ??= composer.current?.passes.find((q) => (q as unknown as { effects?: Effect[] }).effects?.includes(l)) ?? null;
      l.uniforms.get('uAmount')!.value = state.dof;
      l.uniforms.get('uFocus')!.value = Math.hypot(pose.pos[0] - pose.look[0], pose.pos[1] - pose.look[1], pose.pos[2] - pose.look[2]);
      if (pass.current) pass.current.enabled = state.dof > 0.03 || state.warm > 0;
    }
  });
  return (
    <EffectComposer ref={composer} multisampling={quality.msaa} enableNormalPass={false}>
      {quality.ao ? <N8AO aoRadius={2} intensity={2} distanceFalloff={0.7} halfRes quality={quality.tier === 'high' ? 'medium' : 'performance'} color="#000000" /> : <></>}
      {quality.dof ? <Lens ref={lens} /> : <></>}
      <Bloom ref={bloom} mipmapBlur luminanceThreshold={1} luminanceSmoothing={0.25} radius={0.7} intensity={0.6} />
      <ToneMapping mode={ToneMappingMode.NEUTRAL} />
      <Finish ref={finish} />
    </EffectComposer>
  );
}

/** Attend que la matière et le premier décor soient en place, montre la scène, puis assemble la composition. */
function Opening({ ready, onReady }: { ready: () => boolean; onReady: () => void }) {
  const frames = useRef(0), asked = useRef(false);
  useEffect(() => clearPreheat, []);
  useFrame(({ gl, scene, camera }) => {
    if (state.warm > 1) {
      // Rien n'est encore montré : tous les programmes de l'ouverture se compilent en même temps
      if (!asked.current && ready()) { asked.current = true; const go = () => { if (state.warm > 1) state.warm = 1; }; compileFor(gl, [scene], camera, scene).then(go, go); setTimeout(go, 5000); }
      return;
    }
    if (++frames.current === 3) state.warm = 0;
    if (frames.current !== 5) return;
    onReady();
    if (still) state.intro = 1;
    else gsap.to(state, { intro: 1, duration: 3.2, ease: 'power2.out' });
  });
  // Le rendu a lieu à la priorité 1 : les pièces entrent juste avant et ressortent juste après
  useFrame(({ gl, scene, camera }) => { if (!state.warm) stage(gl, camera, scene, performance.now()); }, 0.5);
  useFrame(strike, 2);
  return null;
}

export default function Experience({ onReady, onFail }: { onReady: () => void; onFail: () => void }) {
  const [quality] = useState<Quality | null>(() => { const t = detectTier(); return t && TIERS[t]; });
  const [start] = useState(() => (quality ? pixelRatio(quality, innerWidth, innerHeight) : 1));
  const [dpr, setDpr] = useState(start);
  const [atelier] = useState(() => (quality ? openAtelier(quality, orderFrom(startingPoint())) : null));
  useEffect(() => { if (!quality) onFail(); }, [quality, onFail]);
  if (!quality || !atelier) return null;
  return (
    <Canvas
      dpr={still ? 1 : dpr}
      shadows={quality.shadows > 0 ? 'percentage' : false}
      gl={{ antialias: false, powerPreference: 'high-performance', stencil: false, preserveDrawingBuffer: still }}
      camera={{ fov: 34, near: 0.2, far: 620, position: [0, 0, 40] }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.NoToneMapping;
        gl.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); onFail(); });
      }}
    >
      <PerformanceMonitor
        // Changer de résolution coûte une image longue : on ne le fait que si la machine peine durablement
        // Une baisse n'est pas définitive : quand la machine retrouve 58 images par seconde, la résolution remonte, jusqu'à sa valeur de départ
        bounds={() => [48, 58]}
        // Pendant l'ouverture, les images longues viennent du chargement, pas de la machine
        onDecline={() => state.intro === 1 && setDpr((d) => Math.max(0.65, d - 0.15))}
        onIncline={() => setDpr((d) => Math.min(start, d + 0.15))}
      />
      <CameraRig />
      <Atmosphere quality={quality} />
      <Swarm quality={quality} atelier={atelier} />
      <Decor quality={quality} atelier={atelier} />
      <Fibers />
      <Volumes />
      <Leader />
      <Shutter />
      <Post quality={quality} />
      <Opening ready={() => !!atelier.formations && state.mounted > 0} onReady={onReady} />
    </Canvas>
  );
}
