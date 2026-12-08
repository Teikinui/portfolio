// @ts-check
import { defineConfig } from 'astro/config';

// Déployé sur GitHub Pages : https://teikinui.github.io/portfolio/
export default defineConfig({
  site: 'https://teikinui.github.io',
  base: '/portfolio',
  trailingSlash: 'ignore',
  build: { inlineStylesheets: 'auto' },
});
