// Test d'acceptation de la refonte : Tahiti en 3D, un avion pour fil conducteur, parcours en schémas, histoire racontée.
// Il lit le site construit (dist/), sans navigateur : `npm test` construit puis lance ce fichier.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const dist = new URL('../dist/', import.meta.url);
const read = (p) => readFileSync(new URL(p, dist), 'utf8');
const html = read('index.html');
const count = (re) => (html.match(re) || []).length;

const css = readdirSync(new URL('_astro/', dist))
  .filter((f) => f.endsWith('.css'))
  .map((f) => readFileSync(new URL(`_astro/${f}`, dist), 'utf8'))
  .join('\n') + (html.match(/<style[^>]*>[\s\S]*?<\/style>/g) || []).join('\n');

test('un seul h1, qui nomme la personne et le métier', () => {
  assert.equal(count(/<h1[\s>]/g), 1);
  const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1].replace(/<[^>]+>/g, ' ');
  assert.match(h1, /Teikinui Decian/);
  assert.match(h1, /cloud/i);
});

test('l’accueil porte la scène 3D de Tahiti, avec un repli sans WebGL', () => {
  assert.match(html, /data-tahiti[\s>]/);
  assert.match(html, /<canvas[^>]*data-tahiti-canvas/);
  assert.match(html, /data-tahiti-fallback/);
  assert.doesNotMatch(html, /data-film|data-journey/, 'l’ancien film de particules est retiré');
});

test('la page glisse de droite à gauche : une piste horizontale, tout dedans, vol compris', () => {
  const rail = html.match(/<div class="rail"[^>]*data-rail[\s\S]*<\/main>/)?.[0];
  assert.ok(rail, 'le rail existe');
  assert.match(rail, /data-stick/);
  assert.match(rail, /data-track/);
  const track = rail.slice(rail.indexOf('data-track'));
  assert.match(track, /data-flight[\s>]/, 'le ciel de l’avion vit dans la piste');
  for (const id of ['parcours', 'formation', 'projets', 'competences', 'contact']) assert.ok(track.includes(`id="${id}"`), `${id} est dans la piste`);
  assert.ok(track.indexOf('data-tahiti') < track.indexOf('id="parcours"'), 'Tahiti ouvre la piste');
  assert.ok(track.indexOf('id="contact"') > track.indexOf('id="competences"'), 'le contact ferme la piste');
});

test('l’avion est le fil conducteur : un seul ciel, un départ sur l’île, une arrivée au contact, plus aucun fil linéaire', () => {
  assert.equal(count(/<svg[^>]*data-flight[\s>]/g), 1);
  assert.match(html, /data-flight-origin/, 'l’avion décolle de Papeete, sur l’île');
  assert.match(html, /data-flight-end/, 'l’avion se pose sur le contact');
  assert.doesNotMatch(html, /data-thread|class="thread/, 'le fil linéaire est retiré');
  assert.doesNotMatch(css, /\.thread__lit|\.thread__base/, 'plus de style de fil');
});

test('une histoire racontée de bout en bout : une phrase par étape, dans l’ordre', () => {
  const lines = [...html.matchAll(/data-story="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(lines.length >= 12, `${lines.length} phrases`);
  assert.match(lines[0], /Tahiti/);
  assert.match(lines.at(-1), /suite/);
  assert.ok(new Set(lines).size === lines.length, 'aucune phrase répétée');
  assert.ok(lines.every((l) => l.length < 90), 'phrases courtes');
});

test('les sections suivent le récit : parcours, formation, projets, compétences, contact', () => {
  const ids = [...html.matchAll(/<section[^>]*\sid="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(ids, ['parcours', 'formation', 'projets', 'competences', 'contact']);
  const nav = [...html.match(/class="nav__links"[\s\S]*?<\/div>/)[0].matchAll(/href="(#[^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(nav, ['#parcours', '#formation', '#projets', '#competences']);
});

test('le parcours réunit postes et formations, du plus ancien au plus récent', () => {
  const block = html.match(/id="parcours"[\s\S]*?<\/section>/)[0];
  const order = ['BTS SIO', 'Électricité de Tahiti', 'Chang Sang', 'Gouvernement de la Polynésie', 'Master of Science Cloud'];
  let last = -1;
  for (const label of order) {
    const at = block.indexOf(label);
    assert.ok(at > last, `${label} doit venir après l’étape précédente`);
    last = at;
  }
  assert.match(block, /3 000/, 'le chiffre du CV reste visible');
  const steps = [...block.matchAll(/<article class="step col[^]*?<\/article>/g)].map((m) => m[0]);
  assert.equal(steps.length, 5);
  for (const step of steps) {
    assert.match(step, /<figure[^>]*data-scene="parcours-[^"]+"[^>]*>\s*<svg[^>]*role="img"[^>]*aria-label="[^"]{20,}"/, 'chaque étape a une scène 3D accessible');
    assert.match(step, /class="cb[ "]/, 'objets isométriques');
    assert.doesNotMatch(step, /data-step=|class="dg-pill"|<figcaption/, 'aucune pastille ni légende inutile');
  }
  for (const label of ['Cloudflare Zero Trust', 'GLPI', 'Rundeck']) assert.ok(block.includes(label), `${label} figure dans une scène`);
});

test('chaque projet garde sa page de détail et son schéma', () => {
  for (const id of ['infra', 'ansible', 'obsidian', 'jobboard']) {
    assert.ok(existsSync(join(new URL('.', dist).pathname.replace(/^\/([A-Za-z]:)/, '$1'), 'projets', id, 'index.html')), `page ${id}`);
    assert.match(html, new RegExp(`data-project="${id}"`));
  }
  assert.ok(count(/class="lk[ "]/g) > 8, "les liens verbaux des scènes");
});

test('direction artistique : palette lagon et hibiscus, Plex, aucun violet', () => {
  assert.match(css, /#0a2a30/i, 'fond lagon');
  assert.match(css, /#ff8a6b/i, 'accent corail');
  assert.match(css, /IBM Plex Sans/i);
  assert.match(css, /IBM Plex Mono/i);
  assert.doesNotMatch(css, /#(8b5cf6|7c3aed|a855f7|6d28d9|c4b5fd)/i);
});

test('aucune légende sous un visuel', () => {
  assert.equal(count(/<figcaption/g), 0);
});

test('le contenu reste lisible sans script : titres et textes en clair dans le HTML', () => {
  for (const text of ['Électricité de Tahiti', 'Cloudflare', 'Ansible', 'EPITECH', 'janvier 2027']) {
    assert.ok(html.includes(text), text);
  }
});

test('un interlude de nuages précède chaque grand sujet, et trace une phrase d’histoire', () => {
  assert.ok(count(/class="interlude"/g) >= 5, 'au moins 5 interludes');
  for (const id of ['parcours', 'formation', 'projets', 'competences', 'contact']) {
    const at = html.search(new RegExp(`<section[^>]*[ ]id="${id}"`));
    const before = html.slice(0, at);
    const start = before.lastIndexOf('class="interlude"');
    assert.ok(start > -1, `interlude avant ${id}`);
    const block = before.slice(start);
    assert.ok(!block.includes('</section>'), `interlude collé à ${id}`);
    assert.match(block, /<svg/, `nuages svg avant ${id}`);
    assert.match(block, /aria-hidden="true"/);
    assert.match(block, /data-story="/);
  }
  assert.doesNotMatch(html, /<(section|div)[^>]*(chapter__head|id="contact")[^>]*data-story/, 'les phrases vivent dans les interludes');
  assert.match(css, /\.interlude/);
});

test('l’avion vole derrière le texte des colonnes, la pastille reste au-dessus de tout', () => {
  const z = (sel) => Number([...css.matchAll(new RegExp(String.raw`${sel}\s*\{[^}]*?z-index:\s*(\d+)`, 'g'))][0]?.[1]);
  assert.ok(z(String.raw`\.flight`) < z(String.raw`\.col`), '.flight sous .col');
  assert.ok(z(String.raw`\.flight__story`) > z(String.raw`\.interlude__layer--near`), 'pastille au-dessus des nuages');
});

test('chaque projet a sa scène isométrique animée, sur l’accueil et sur sa page', () => {
  for (const id of ['infra', 'ansible', 'obsidian', 'jobboard']) {
    const m = html.match(new RegExp(`<figure[^>]*data-scene="${id}"[^>]*>[^]*?</figure>`));
    assert.ok(m, `scène ${id} dans l’accueil`);
    assert.match(m[0], /<svg[^>]*role="img"[^>]*aria-label="[^"]{20,}"/, `${id} : svg décrit`);
    assert.ok((m[0].match(/<(polygon|rect|circle|ellipse|line|text)\b/g) || []).length < 250, `${id} : moins de 250 éléments`);
    assert.doesNotMatch(m[0], /data-step=|class="stp"/, `${id} : aucun numéro nu dans la scène`);
    const page = read(`projets/${id}/index.html`);
    assert.match(page, new RegExp(`data-scene="${id}"`), `scène ${id} sur sa page`);
  }
  for (const label of ['Cloudflare Zero Trust', 'WireGuard', 'Playbook', 'Debian', 'Coffre Obsidian', 'React']) assert.ok(html.includes(label), label);
  const infra = html.match(/<figure[^>]*data-scene="infra"[^>]*>[^]*?<\/figure>/)[0];
  assert.match(infra, />Public</);
  assert.match(infra, />Admin</);
  assert.doesNotMatch(html, /<figcaption/);
  assert.match(css, /\.scene/);
  assert.match(css, /@keyframes/);
});

test('la formation est un escalier animé, avec une liste lisible et les certifications', () => {
  const fig = html.match(/<figure[^>]*data-scene="formation"[^>]*>[^]*?<\/figure>/)?.[0];
  assert.ok(fig, 'scène formation');
  assert.match(fig, /<svg[^>]*role="img"[^>]*aria-label="[^"]{20,}"/);
  assert.ok((fig.match(/<(polygon|rect|circle|ellipse|line|text)\b/g) || []).length < 250, 'moins de 250 éléments');
  const block = html.match(/id="formation"[^]*?<\/section>/)[0];
  const list = block.match(/<ol class="formation__list"[^]*?<\/ol>/)?.[0];
  assert.ok(list, 'liste HTML');
  for (const t of ['BTS SIO', 'Master of Science Cloud', 'Prépa Master', 'Piscine', 'Bootcamp Sysadmin', 'janvier 2027']) assert.ok(list.includes(t), t);
  assert.equal((list.match(/<li\b/g) || []).length, 3, 'trois paliers, sans marche Prépa séparée');
  assert.match(list, /<h3 class="formation__t">Master of Science Cloud<\/h3>[\s\S]*?EPITECH Paris · 2026 — 2029[\s\S]*?class="formation__prepa">Prépa Master<\/p>[\s\S]*?class="formation__piscine">Piscine<\/p>[\s\S]*?class="formation__bootcamp-title">Bootcamp Sysadmin<\/p>[\s\S]*?Ansible[\s\S]*?Debian[\s\S]*?MariaDB[\s\S]*?Bash/, 'Master > Prépa > Piscine > Bootcamp et ses outils');
  assert.match(fig, /Master of Science Cloud[^\"]*Prépa Master[^\"]*Piscine[^\"]*Bootcamp Sysadmin[^\"]*alternance/, 'hiérarchie dans l’aria-label');
  assert.match(fig, /class="flab-d flab-prep"[^>]*>Prépa Master<\/text>[\s\S]*?class="flab-d flab-bootcamp"[^>]*>Piscine › Bootcamp Sysadmin<\/text>/, 'hiérarchie visible dans la scène');
  assert.doesNotMatch(fig, /data-step=|class="fpill/, 'aucune pastille numérotée');
  assert.match(fig, /class="fprep"[\s\S]*?class="fpisc-t"[\s\S]*?class="fboot-t"/, 'blocs imbriqués sur la marche Master');
  const comp = html.match(/id="competences"[^]*?<\/section>/)[0];
  for (const c of ['SecNumacadémie (ANSSI)', 'SENS CYBER', 'PIX', 'AWS Educate · Cloud Computing 101']) {
    assert.ok(block.includes(c), `${c} dans la formation`);
    assert.ok(!comp.includes(c), `${c} absent des compétences`);
  }
  assert.match(css, /@keyframes fs0/);
});

test('compétences : cinq mondes de survol avec scène accessible et commandes', async () => {
  const block = html.match(/id="competences"[\s\S]*?<\/section>/)[0];
  const panels = block.split('<div class="skill-flight col"').slice(1).map((part) => part.split('<div class="skill-flight col"')[0]);
  assert.equal(panels.length, 5);
  for (const [i, id] of ['cloud', 'conteneurs', 'automatisation', 'reseaux', 'systemes'].entries()) {
    assert.match(panels[i], new RegExp(`data-skill-scene="${id}"[\\s\\S]*?<svg[^>]*role="img"[^>]*aria-label="[^"]{20,}"`), id);
    assert.match(panels[i], /<button\b[^>]*data-action/, `${id} : commande`);
    assert.ok((panels[i].match(/<(polygon|rect|circle|ellipse|line|text)\b/g) || []).length < 400, `${id} : moins de 400 éléments`);
  }
  const { stack } = await import('../src/data/content.js');
  for (const it of stack.flatMap((s) => s.items)) assert.ok(block.includes(`>${it}</button>`), it);
  assert.doesNotMatch(block, /<figcaption/);
  assert.doesNotMatch(html, /data-worlds/, 'plus de monde superposé aux panneaux');
  assert.equal((block.match(/class="skill-flight__sr"/g) || []).length, 5, 'texte de secours pour lecteurs d’écran');
  assert.doesNotMatch(block, /class="sk-stage"/, 'aucune pastille chiffrée dans les scènes');
  const fullscreen = [...css.matchAll(/\.skill-flight__webgl\s*\{([^}]*)\}/g)].map((m) => m[1]).find((r) => /position:\s*fixed/.test(r));
  assert.ok(fullscreen && /inset:\s*0/.test(fullscreen) && /width:\s*100vw/.test(fullscreen) && /height:\s*100dvh/.test(fullscreen), 'canvas fixé plein écran');
  const client = readFileSync(new URL('../src/scripts/skills.js', import.meta.url), 'utf8');
  assert.match(client, /import\('\.\/skills-flight-3d\.js'\)/, 'Three est chargé au besoin');
});

test('les preuves des outils viennent du parcours et des projets, sinon du rôle', async () => {
  const { toolFacts } = await import('../src/data/tool-facts.js');
  assert.match(toolFacts['Cloudflare Zero Trust'], /Gouvernement de la Polynésie française.*3 000/);
  assert.match(toolFacts['Cloudflare Tunnel'], /Héberger mes services sur un NAS/);
  assert.match(toolFacts['Microsoft Entra ID'], /Gouvernement de la Polynésie française/);
  assert.match(toolFacts.Proxmox, /virtualisation/);
  assert.ok(Object.values(toolFacts).every((text) => text.length > 20));
});

test('le parcours ouvre sur une frise chronologique à deux voies', () => {
  const block = html.match(/id="parcours"[\s\S]*?<\/section>/)[0];
  const frise = block.match(/data-scene="frise"[\s\S]*?<\/svg>/);
  assert.ok(frise, 'frise présente');
  assert.match(frise[0], /<svg[^>]*role="img"[^>]*aria-label="[^"]{20,}"/);
  for (const label of ['BTS SIO', 'Électricité de Tahiti', 'Chang Sang Consulting', 'Gouvernement de la Polynésie', 'Master of Science Cloud']) {
    assert.ok(frise[0].includes(`>${label}</text>`), `${label} figure dans la frise`);
  }
  assert.ok(block.indexOf('data-scene="frise"') < block.indexOf('class="step '), 'la frise précède les étapes');
  assert.doesNotMatch(block, /data-step=/, 'aucune pastille numérotée');
});

test('la formation donne des années, les détails projets des noms plutôt que des index nus', () => {
  const block = html.match(/id="formation"[^]*?<\/section>/)[0];
  const list = block.match(/<ol class="formation__list"[^]*?<\/ol>/)[0];
  assert.deepEqual([...list.matchAll(/class="formation__n mono"[^>]*>([^<]+)</g)].map((m) => m[1]), ['2022', '2026', '2027']);
  for (const id of ['infra', 'ansible', 'obsidian', 'jobboard']) {
    const page = read(`projets/${id}/index.html`);
    assert.doesNotMatch(page, /data-step=/);
  }
});
