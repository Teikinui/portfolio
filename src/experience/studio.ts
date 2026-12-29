/**
 * Le studio : des boîtes à lumière à bords doux autour de l'objet, comme pour une photo de produit.
 * Dessiné par un seul shader, cuit une fois en carte d'environnement.
 */
import * as THREE from 'three';

type Box = { dir: [number, number, number]; size: [number, number]; soft: number; color: string; power: number };
const BOXES: Box[] = [
  // Grande source zénithale, légèrement en avant : elle dessine les faces supérieures
  { dir: [0.05, 1, 0.22], size: [0.78, 0.4], soft: 0.22, color: '#f4f8fc', power: 5.2 },
  // Lame latérale gauche, étroite : le filet clair le long des arêtes
  { dir: [-1, 0.42, 0.3], size: [0.9, 0.085], soft: 0.05, color: '#ffffff', power: 9 },
  // Contre-jour froid, à droite et derrière
  { dir: [0.92, 0.26, -0.5], size: [0.36, 0.62], soft: 0.2, color: '#a8d8ff', power: 3.4 },
  // Face, très large et basse en puissance : elle déboucle les noirs sans les laver
  { dir: [0.25, 0.3, 1], size: [0.62, 0.3], soft: 0.3, color: '#e6eef6', power: 1.7 },
  // Fond bleu profond
  { dir: [-0.3, 0.1, -1], size: [0.9, 0.16], soft: 0.16, color: '#3c86ff', power: 1.5 },
  // Rappel du sol
  { dir: [0, -1, 0], size: [0.9, 0.9], soft: 0.5, color: '#8a96a4', power: 0.26 },
];

export function bakeStudio(renderer: THREE.WebGLRenderer) {
  const n = BOXES.length, v = new THREE.Vector3(), up = new THREE.Vector3(), side = new THREE.Vector3();
  const dir: THREE.Vector3[] = [], u: THREE.Vector3[] = [], w: THREE.Vector3[] = [], col: THREE.Vector3[] = [], form: THREE.Vector3[] = [];
  for (const b of BOXES) {
    v.set(...b.dir).normalize(); up.set(0, 1, 0); if (Math.abs(v.y) > 0.9) up.set(0, 0, 1);
    side.crossVectors(up, v).normalize(); up.crossVectors(v, side);
    const c = new THREE.Color(b.color).multiplyScalar(b.power);
    dir.push(v.clone()); u.push(side.clone()); w.push(up.clone()); col.push(new THREE.Vector3(c.r, c.g, c.b)); form.push(new THREE.Vector3(b.size[0], b.size[1], b.soft));
  }
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: { uDir: { value: dir }, uU: { value: u }, uW: { value: w }, uCol: { value: col }, uForm: { value: form } },
    vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: /* glsl */ `
      uniform vec3 uDir[${n}], uU[${n}], uW[${n}], uCol[${n}], uForm[${n}]; varying vec3 vD;
      void main(){
        vec3 d = normalize(vD);
        vec3 c = mix(vec3(.010, .012, .016), vec3(.055, .066, .082), smoothstep(-.35, .75, d.y));
        for (int i = 0; i < ${n}; i++) {
          float f = dot(d, uDir[i]); if (f <= .05) continue;
          vec2 q = abs(vec2(dot(d, uU[i]), dot(d, uW[i])) / f) - uForm[i].xy;
          float m = 1. - smoothstep(-uForm[i].z, uForm[i].z, max(q.x, q.y));
          c += uCol[i] * m * m;
        }
        gl_FragColor = vec4(c, 1.);
      }`,
  });
  const scene = new THREE.Scene(), mesh = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 24), material);
  scene.add(mesh);
  const pmrem = new THREE.PMREMGenerator(renderer), target = pmrem.fromScene(scene, 0.03, 0.1, 50, { size: 512 });
  pmrem.dispose(); mesh.geometry.dispose(); material.dispose();
  return target;
}
