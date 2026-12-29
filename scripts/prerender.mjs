/**
 * Écrit le contenu réel dans dist/index.html : lisible sans JavaScript, sans WebGL et par les moteurs.
 * SITE_URL=https://exemple.fr npm run build ajoute l'adresse canonique et l'image de partage absolue.
 */
import { readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const { render, seo, identity, contact, domains } = await import(pathToFileURL(resolve('.ssr/entry-server.js')).href);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const site = process.env.SITE_URL?.replace(/\/$/, '');

const person = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: `${identity.firstName} ${identity.lastName}`,
  description: seo.description,
  affiliation: { '@type': 'CollegeOrUniversity', name: identity.school },
  knowsAbout: Object.values(domains).map((d) => d.title.join(' ')),
  sameAs: [contact.linkedin, contact.github],
  ...(site && { url: site }),
};
const chunks = readdirSync('dist/assets').filter((f) => /^(Experience|engine|director|atelier\.worker)-.*\.js$/.test(f)).map((f) => `./assets/${f}`);
const font = readdirSync('dist/assets').find((f) => /^geist-latin-wght-normal-.*\.woff2$/.test(f));
if (!font) throw new Error('Police Geist absente de dist/assets');
const head = [
  // La police du nom et des titres part avec le HTML, sans attendre la feuille de style
  `<link rel="preload" as="font" type="font/woff2" href="./assets/${font}" crossorigin />`,
  `<meta property="og:type" content="profile" />`,
  `<meta property="og:locale" content="fr_FR" />`,
  `<meta property="og:title" content="${esc(seo.title)}" />`,
  `<meta property="og:description" content="${esc(seo.description)}" />`,
  `<meta name="twitter:card" content="summary_large_image" />`,
  ...(site ? [`<link rel="canonical" href="${esc(site)}/" />`, `<meta property="og:url" content="${esc(site)}/" />`, `<meta property="og:image" content="${esc(site)}/og.jpg" />`] : []),
  // La scène ne se précharge que si le film va démarrer : la version texte ne télécharge pas la 3D.
  // Préchargement immédiat (dans le head, pas d'attente de DOMContentLoaded) : la détection film est dupliquée pour partir au plus tôt.
  `<script>(function(){try{var m=new URLSearchParams(location.search).get('mode');try{m=m||localStorage.getItem('td-mode')}catch(e){}var calm=matchMedia('(prefers-reduced-motion: reduce)').matches,gl=false;try{gl=!!document.createElement('canvas').getContext('webgl2')}catch(e){}if(gl&&m!=='texte'&&(!calm||m==='film'))${JSON.stringify(chunks)}.forEach(function(h){var l=document.createElement('link');l.rel='modulepreload';l.href=h;document.head.append(l)})}catch(e){}})()</script>`,
  `<script type="application/ld+json">${JSON.stringify(person).replace(/</g, '\\u003c')}</script>`,
].join('\n    ');

const file = 'dist/index.html';
let html = readFileSync(file, 'utf8');
for (const mark of ['<!--head-->', '<!--app-->']) if (!html.includes(mark)) throw new Error(`Repère ${mark} absent de ${file}`);
html = html
  .replace(/<title>.*?<\/title>/s, () => `<title>${esc(seo.title)}</title>`)
  .replace(/<meta name="description"[^>]*>/, () => `<meta name="description" content="${esc(seo.description)}" />`)
  .replace('<!--head-->', () => head)
  .replace('<!--app-->', () => render());
writeFileSync(file, html);
rmSync('.ssr', { recursive: true, force: true });
console.log(`dist/index.html prérendu, ${Math.round(html.length / 1024)} Ko${site ? '' : ' (sans SITE_URL : pas d’adresse canonique ni d’image de partage)'}`);
