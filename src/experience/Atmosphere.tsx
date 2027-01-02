/** Ciel, brouillard, sol et lumières : tout ce qui n'est pas de la matière. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { at } from './chapters';
import { pose, state } from './director';
import { PAPEETE, toHome } from './island';
import { LOOK } from './kit/hardware';
import type { Quality } from './quality';
import { bakeStudio } from './studio';

const color = new THREE.Color(), light = new THREE.Vector3();
/** L'onde de l'accueil : toutes les 8 s, un signal part de Papeete et parcourt l'île. Absente si le mouvement réduit est demandé, et des images fixes. */
const port = toHome(PAPEETE.x, 0, PAPEETE.z), SWEEP = { every: 8, lasts: 5.5, reach: 40 };
const calm = () => new URLSearchParams(location.search).has('still') || matchMedia('(prefers-reduced-motion: reduce)').matches;

export function Atmosphere({ quality }: { quality: Quality }) {
  const key = useRef<THREE.DirectionalLight>(null);
  const rim = useRef<THREE.PointLight>(null), back = useRef<THREE.DirectionalLight>(null);
  const { gl, scene: world } = useThree();
  useEffect(() => { const t = bakeStudio(gl); world.environment = t.texture; return () => { world.environment = null; t.dispose(); }; }, [gl, world]);
  const target = useMemo(() => new THREE.Object3D(), []);

  const sky = useMemo(() => {
    const uniforms = {
      uHorizon: { value: new THREE.Color() }, uZenith: { value: new THREE.Color() }, uGlow: { value: new THREE.Color() },
      uGlowAt: { value: new THREE.Vector4() }, uAspect: { value: 1 },
    };
    // Plein écran, dessiné en premier : le ciel n'a ni bord ni couture.
    const material = new THREE.ShaderMaterial({
      uniforms, depthTest: false, depthWrite: false,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv * 2. - 1.; gl_Position = vec4(position.xy * 2., 1., 1.); }',
      fragmentShader: /* glsl */ `
        uniform vec3 uHorizon, uZenith, uGlow; uniform vec4 uGlowAt; uniform float uAspect; varying vec2 vUv;
        float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
        void main(){
          float y = abs(vUv.y - .02);
          vec3 c = mix(uHorizon, uZenith, smoothstep(.12, 1.25, y));
          vec2 d = (vUv - uGlowAt.xy) * vec2(uAspect, 1.35);
          float g = exp(-dot(d, d) / (uGlowAt.z * uGlowAt.z));
          c = mix(c, uGlow, clamp(g * uGlowAt.w * .62, 0., .96));
          c += (h(gl_FragCoord.xy) - .5) / 190.;
          gl_FragColor = vec4(max(c, 0.), 1.);
        }`,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material);
    mesh.frustumCulled = false; mesh.renderOrder = -100;
    return { mesh, uniforms };
  }, []);

  const floor = useMemo(() => {
    const uniforms = {
      uColor: { value: new THREE.Color() }, uFogColor: { value: new THREE.Color() }, uFog: { value: 0.01 },
      uOn: { value: 0 }, uGloss: { value: 0.7 }, uGlow: { value: new THREE.Color() }, uGlowOn: { value: 0 }, uEye: { value: new THREE.Vector3() },
    };
    const material = new THREE.ShaderMaterial({
      uniforms, transparent: true, depthWrite: false,
      vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: /* glsl */ `
        uniform vec3 uColor, uFogColor, uGlow, uEye; uniform float uFog, uOn, uGloss, uGlowOn; varying vec3 vW;
        float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
        void main(){
          vec3 toEye = uEye - vW; float d = length(toEye); float fres = pow(1. - clamp(toEye.y / d, 0., 1.), 4.);
          vec2 j = abs(fract(vW.xz / 4.8) - .5); vec2 w = fwidth(vW.xz / 4.8) * 1.2;
          float joint = max(smoothstep(.5 - w.x - .003, .5, j.x), smoothstep(.5 - w.y - .003, .5, j.y)) * (1. - smoothstep(.02, .16, max(w.x, w.y)));
          float fog = 1. - exp(-uFog * uFog * d * d);
          vec3 c = mix(uColor, uGlow, fres * uGlowOn * .16) * (1. - joint * .45);
          c += (h(gl_FragCoord.xy) - .5) / 220.;
          // Ce qui reste transparent laisse voir le reflet
          float a = mix(uGloss, .52, fres * .7);
          // Au loin, le sol se dissout dans le ciel : aucune ligne d'horizon
          gl_FragColor = vec4(mix(c, uFogColor, fog), mix(a, 1., fog) * (1. - smoothstep(.72, .995, fog)) * uOn);
        }`,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(900, 900).rotateX(-Math.PI / 2), material);
    mesh.renderOrder = 5; mesh.frustumCulled = false;
    return { mesh, uniforms };
  }, []);

  const waves = useMemo(() => !calm(), []), opened = useRef(0);

  useFrame(({ scene, camera, size, clock }) => {
    const { uHorizon, uZenith, uGlow, uGlowAt, uAspect } = sky.uniforms;
    uHorizon.value.set(state.horizon); uZenith.value.set(state.zenith); uGlow.value.set(state.glow);
    uAspect.value = size.width / size.height;
    // Le halo est ancré dans le monde, à l'aplomb de la source de contre-jour
    light.set(state.rimX, state.rimY, state.rimZ);
    // La brume s'éclaire en regardant vers la source
    LOOK.uHazeDir.value.copy(light).applyMatrix4(camera.matrixWorldInverse).normalize();
    LOOK.uHaze.value.copy(uGlow.value).multiplyScalar(state.haze * state.glowOn);
    LOOK.uTime.value = clock.elapsedTime; LOOK.uLed.value = state.led;
    LOOK.uFocus.value.set(state.focus.x, state.focus.y, state.focus.z, state.focusOn); LOOK.uFocusR.value = state.focusR;
    LOOK.uCarrier.value.set(state.carrier.x, state.carrier.y, state.carrier.z, state.carrierOn);
    if (state.intro < 1) opened.current = clock.elapsedTime;
    // L'onde s'éteint avec le défilement, sans coupure
    const home = waves && state.intro === 1 ? 1 - THREE.MathUtils.smoothstep(state.p, 0.3, at('school', -0.5)) : 0, u = home ? ((clock.elapsedTime - opened.current) % SWEEP.every) / SWEEP.lasts : 1;
    LOOK.uSweep.value.set(port[0], port[2], u * SWEEP.reach, u < 1 ? home * Math.min(1, u * 8) * (1 - u * u) : 0);
    const spot = light.project(camera), front = spot.z < 1 ? 1 : 0;
    uGlowAt.value.set(THREE.MathUtils.clamp(spot.x, -1.6, 1.6) * front, THREE.MathUtils.clamp(spot.y, -1, 1) * front, state.glowSize, state.glowOn);

    const fog = (scene.fog ??= new THREE.FogExp2(0x000000, 0.01)) as THREE.FogExp2;
    fog.color.set(state.horizon); fog.density = state.fog * (size.width / size.height < 0.9 ? 0.64 : 1);
    scene.environmentIntensity = state.env;
    scene.environmentRotation.y = pose.pos[0] * 0.012 + pose.pos[2] * 0.004 + state.spin;

    const f = floor.uniforms;
    f.uColor.value.set(state.floorColor); f.uFogColor.value.copy(fog.color); f.uFog.value = fog.density;
    f.uOn.value = state.floorOn; f.uGloss.value = quality.mirror ? state.floorGloss : 0.96;
    f.uGlow.value.copy(uGlow.value); f.uGlowOn.value = state.glowOn; f.uEye.value.copy(camera.position);
    floor.mesh.position.set(camera.position.x, state.floorY, camera.position.z);
    floor.mesh.visible = state.warm === 1 || (!state.warm && state.floorOn > 0.005);

    if (key.current) {
      target.position.set(...pose.look); target.updateMatrixWorld();
      key.current.position.set(pose.look[0] + state.keyX, pose.look[1] + 50, pose.look[2] + state.keyZ);
      key.current.intensity = state.key;
    }
    if (back.current) { back.current.position.set(pose.look[0] - state.keyX * 0.9, pose.look[1] + 20, pose.look[2] - 40); back.current.intensity = state.back; }
    if (rim.current) {
      rim.current.position.set(state.rimX, state.rimY, state.rimZ);
      rim.current.intensity = state.rim;
      rim.current.color.copy(color.set(state.rimColor));
    }
  }, -2);

  return (
    <>
      <primitive object={sky.mesh} />
      <primitive object={floor.mesh} />
      <primitive object={target} />
      <directionalLight
        ref={key} target={target} color="#eef4fa" castShadow={quality.shadows > 0}
        shadow-mapSize={[quality.shadows || 512, quality.shadows || 512]} shadow-bias={-0.0006} shadow-normalBias={0.05}
      >
        <orthographicCamera attach="shadow-camera" args={[-46, 46, 46, -46, 1, 150]} />
      </directionalLight>
      <directionalLight ref={back} target={target} color="#9fcbff" />
      <pointLight ref={rim} decay={1.15} distance={170} />
    </>
  );
}
