import { existsSync, readFileSync } from 'node:fs';
import { renderToString } from 'react-dom/server';
import { createElement } from 'react';
import { describe, expect, it } from 'vitest';

const content = await import('../src/content/portfolio');
const { certifications, closing, domains, figure, homelabSteps, journey, processes, projects, resume } = content;
const { LEVELS } = content;
const { App } = await import('../src/App');
const { BEAT_IDS, CHAPTERS, HOMELAB_STEPS } = await import('../src/experience/chapters');
const { anchorOf } = await import('../src/film/anchors');
const html = renderToString(createElement(App));
const plain = (s: string) => s.replace(/[\u202f\u00a0]/g, ' ');
const text = plain(html.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&#x27;/g, '’')).replace(/\s+/g, ' ');
const skills = Object.values(domains).flatMap((d) => d.groups.flatMap((g) => g.skills).map((s, i) => ({ ...s, id: `${d.id}.${i}` })));

describe('contenu', () => {
  it('le CV Cloud existe et est proposé, seul', () => {
    expect(existsSync(`public/cv/${resume.file}`)).toBe(true); expect(html).toContain(`./cv/${resume.file}`);
    expect(html.match(/\.\/cv\//g)!.length).toBeGreaterThan(0); expect(html).not.toContain('Alternance_Admin');
  });
  it('l’essentiel est dans la page, sans 3D', () => {
    for (const s of ['Teikinui', 'DECIAN', 'Futur architecte cloud', 'Master of Science Cloud', 'EPITECH Paris', 'À la recherche d’une alternance dès janvier 2027', 'Île-de-France', '3 000+', '2 à 3 ans', '4 semaines en entreprise, 2 semaines à l’école', 'Architecting the Invisible']) expect(text).toContain(s);
  });
  it('compétences, processus, projets, parcours et certifications sont tous rendus', () => {
    for (const s of skills) { expect(text).toContain(plain(s.name)); expect(text, s.name).toContain(plain(s.use)); }
    for (const p of processes.items) for (const s of p.steps) expect(text).toContain(s);
    for (const p of projects) { expect(text).toContain(p.title); for (const s of p.study) expect(text).toContain(plain(s.text)); }
    for (const j of journey) { expect(text).toContain(j.place); for (const i of j.items) expect(text).toContain(plain(i.text)); }
    for (const c of certifications.items) { expect(text).toContain(c.name); expect(existsSync(`public/certs/${c.logo}`), c.logo).toBe(true); }
    for (const f of closing.facts) expect(text).toContain(plain(f.value));
  });
  it('l’accueil donne l’expérience, la recherche et les accès directs', () => {
    const hero = html.slice(html.indexOf('data-beat="hero"'), html.indexOf('data-beat="school"'));
    for (const s of ['sécurité opérationnelle', 'Gouvernement de la Polynésie française', 'EPITECH Paris', 'janvier 2027', 'Île-de-France']) expect(plain(hero)).toContain(s);
    for (const to of ['#projects', '#journey', '#contact']) expect(hero).toContain(`href="${to}"`);
    expect(hero).toContain(resume.file);
  });
  it('le résumé dit où chaque compétence a été pratiquée', () => {
    const brief = plain(html.slice(html.indexOf('id="bref"'), html.indexOf('</dialog>', html.indexOf('id="bref"'))));
    for (const l of Object.values(LEVELS)) expect(brief).toContain(l);
    for (const j of journey.filter((x) => x.job)) { expect(brief).toContain(j.title); expect(brief).toContain(plain(j.date)); }
    for (const p of projects) expect(brief).toContain(`href="#${p.id}"`);
    for (const s of skills) expect(brief, s.name).toContain(s.name);
  });
  it('un niveau est affiché si et seulement si la pratique est documentée', () => { for (const s of skills) expect(!!s.level, s.name).toBe(!!s.xp); });
  it('chaque contribution et chaque projet renvoie à une scène qui existe', () => {
    for (const j of journey) for (const i of j.items) if (i.to) expect(html, i.text).toContain(` id="${i.to}"`);
    for (const p of projects) for (const f of p.flow) expect(text).toContain(plain(f.role));
  });
  it('l’interface est en français', () => {
    const titles = [...CHAPTERS.map((c) => c.label), ...Object.values(domains).map((d) => d.title.join(' '))].join(' ');
    expect(titles).not.toMatch(/\b(Identity|Journey|Projects|Cybersecurity|Networking|Systems|Artificial|Automation)\b/);
  });
  it('chaque compétence et chaque processus désigne une pièce de la scène', () => {
    for (const s of skills) expect(anchorOf(s.id), s.name).toBeDefined();
    processes.items.forEach((_, i) => expect(anchorOf(`process.${i}`)).toBeDefined());
  });
  it('une étude de cas ouverte reçoit la molette et le clic, même dans un temps du film où le pointeur est coupé', () => {
    expect(readFileSync('src/styles/film.css', 'utf8')).toMatch(/\.film \.study\[open\] \{[^}]*pointer-events: auto/);
  });
  it('l’en-tête collant de la version texte ne laisse pas passer les clics vers les liens cachés dessous', () => {
    expect(readFileSync('src/styles/document.css', 'utf8')).toMatch(/html:not\(\.film\) \.top \{[^}]*pointer-events: auto/);
  });
  it('chaque moment du film a une ancre unique dans la page', () => {
    const ids = new Set([...BEAT_IDS, ...CHAPTERS.map((c) => c.id)]);
    for (const id of ids) expect(html.match(new RegExp(` id="${id}"`, 'g')), id).toHaveLength(1);
    expect(homelabSteps).toHaveLength(HOMELAB_STEPS);
  });
  it('aucune certification AWS professionnelle n’est annoncée', () => {
    expect(text).not.toMatch(/AWS Certified|Solutions Architect|certifié/i);
    expect(certifications.items.filter((c) => /AWS/.test(c.org)).every((c) => c.org === 'AWS Educate')).toBe(true);
  });
  it('ni téléphone, ni adresse IP, ni domaine privé, ni identifiant', () => {
    const source = readFileSync('src/content/portfolio.ts', 'utf8') + html;
    expect(text).not.toMatch(/(\+\d{2,3}|\b0\d)([ .]?\d{2}){4}/);
    expect(source).not.toMatch(/\b(?:\d{1,3}\.){3}\d{1,3}\b/);
    expect(source).not.toMatch(/\b[\w-]+\.(?:local|lan|internal|home|gov\.pf|pf)\b/i);
    expect(source).not.toMatch(/(?:password|secret|token|api[_-]?key)\s*[:=]/i);
  });
  it('aucun pourcentage de compétence', () => expect(text).not.toMatch(/\d ?%/));
  it('le chiffre clé reste attribué avec prudence', () => { expect(figure.text).toMatch(/^Participation/); expect(plain(figure.value)).toBe('3 000+'); });
  it('chaque lien externe est en https et protégé', () => {
    for (const a of html.match(/<a [^>]*target="_blank"[^>]*>/g) ?? []) { expect(a).toContain('href="https://'); expect(a).toContain('rel="noreferrer"'); }
  });
});
