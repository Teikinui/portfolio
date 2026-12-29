/**
 * Tire de la scène les images fixes de la version texte et l'image de partage.
 * À relancer après un changement visuel : npm run stills, puis npm run build pour les publier.
 * Travaille sur le site construit ; Chrome doit être installé.
 */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { preview } from 'vite';

/** Chapitre → moment du film (identifiant du texte, avancée dans ce texte : voir src/experience/chapters.ts). */
const STILLS = { identity: ['hero', 0], epitech: ['school', 0.5], expertise: ['cloud', 0.4], projects: ['homelab', 0.21], journey: ['paris', 0.4], certifications: ['certifications', 0.5], contact: ['contact', 1] };
if (!existsSync('dist/index.html')) throw new Error('Construire le site d’abord : npm run build');
const server = await preview({ preview: { port: 5198, strictPort: true }, logLevel: 'error' });
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu', '--ignore-gpu-blocklist'] });

async function open(width, height) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.goto('http://localhost:5198/?q=high&still&mode=film');
  await page.waitForSelector('.scene[data-ready]', { timeout: 60_000 });
  return page;
}
async function seek(page, [beat, u]) {
  await page.evaluate(([beat, u]) => {
    const s = getComputedStyle(document.querySelector(`[data-beat="${beat}"]`)), a = +s.getPropertyValue('--a'), b = +s.getPropertyValue('--b');
    window.scrollTo(0, ((document.documentElement.scrollHeight - innerHeight) * (a + (b - a) * u)) / 100);
  }, [beat, u]);
  await page.waitForTimeout(3200);
}

try {
  mkdirSync('public/stills', { recursive: true });
  const wide = await open(1680, 720);
  for (const [name, at] of Object.entries(STILLS)) {
    await seek(wide, at);
    const data = await wide.evaluate(() => document.querySelector('.scene canvas').toDataURL('image/webp', 0.8));
    const bytes = Buffer.from(data.split(',')[1], 'base64');
    writeFileSync(`public/stills/${name}.webp`, bytes);
    console.log(`${name}.webp`, `${Math.round(bytes.length / 1024)} Ko`);
  }
  const share = await open(1200, 630);
  await share.addStyleTag({ content: '.top__nav, .rail, .actions { display: none !important }' });
  await seek(share, STILLS.identity);
  await share.screenshot({ path: 'public/og.jpg', type: 'jpeg', quality: 86 });
  console.log('og.jpg');
} finally {
  await browser.close();
  await new Promise((done) => server.httpServer.close(done));
}
