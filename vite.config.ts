import { existsSync, readdirSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

// Les CV déposés dans public/cv deviennent téléchargeables automatiquement.
const cvFiles = existsSync('public/cv') ? readdirSync('public/cv').filter((f) => f.endsWith('.pdf')) : [];

/**
 * Deux avertissements de la console viennent de dépendances ; on corrige leur cause au passage.
 * Si une mise à jour change ces lignes, le remplacement ne s'applique plus et l'avertissement revient : rien ne casse.
 */
const CLOCK = `{ autoStart: true, running: false, startTime: 0, oldTime: 0, elapsedTime: 0,
  start() { this.startTime = this.oldTime = performance.now(); this.elapsedTime = 0; this.running = true; },
  stop() { this.getElapsedTime(); this.running = false; this.autoStart = false; },
  getElapsedTime() { this.getDelta(); return this.elapsedTime; },
  getDelta() { if (this.autoStart && !this.running) { this.start(); return 0; } if (!this.running) return 0; const now = performance.now(), d = (now - this.oldTime) / 1000; this.oldTime = now; this.elapsedTime += d; return d; } }`;
const upstream: Plugin = {
  name: 'upstream-warnings',
  enforce: 'pre',
  transform(code, id) {
    // React Three Fiber crée encore THREE.Clock, déprécié par three
    if (/@react-three[\\/]fiber/.test(id) && code.includes('new THREE.Clock()')) return code.replace('new THREE.Clock()', CLOCK);
    // N8AO lit des textures sans mipmap dans une boucle à sortie variable : le niveau de détail doit être explicite
    if (/n8ao[\\/]dist/.test(id)) return code.replaceAll('texture2D(tDiffuse, uv + offset)', 'textureLod(tDiffuse, uv + offset, 0.)').replaceAll('texture2D(sceneDepth, uv + offset)', 'textureLod(sceneDepth, uv + offset, 0.)');
  },
};

export default defineConfig({
  base: './',
  plugins: [upstream, react()],
  optimizeDeps: { rolldownOptions: { plugins: [upstream] } },
  define: { __CV_FILES__: JSON.stringify(cvFiles) },
  build: { target: 'es2022', chunkSizeWarningLimit: 1600 },
});
