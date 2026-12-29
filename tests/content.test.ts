import { existsSync, readFileSync } from 'node:fs';
import { renderToString } from 'react-dom/server';
import { createElement } from 'react';
import { describe, expect, it, vi } from 'vitest';

const content = await import('../src/content/portfolio');
const { certifications, closing, domains, figure, homelabSteps, journey, processes, projects, resumes } = content;
vi.stubGlobal('__CV_FILES__', resumes.map((r) => r.file));
const { App } = await import('../src/App');
const { BEAT_IDS, CHAPTERS, HOMELAB_STEPS } = await import('../src/experience/chapters');
const { anchorOf } = await import('../src/film/anchors');
const html = renderToString(createElement(App));
const plain = (s: string) => s.replace(/[\u202f\u00a0]/g, ' ');
const text = plain(html.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&#x27;/g, '’')).replace(/\s+/g, ' ');
const skills = Object.values(domains).flatMap((d) => d.groups.flatMap((g) => g.skills).map((s, i) => ({ ...s, id: `${d.id}.${i}` })));

describe('contenu', () => {
  it('les quatre CV existent et sont proposés, le CV Cloud en premier', () => {
    expect(resumes).toHaveLength(4);
    expect(resumes[0].id).toBe('cloud');
    for (const r of resumes) { expect(existsSync(`public/cv/${r.file}`), r.file).toBe(true); expect(html).toContain(`./cv/${r.file}`); }
  });
  it('l’essentiel est dans la page, sans 3D', () => {
    for (const s of ['Teikinui', 'DECIAN', 'Futur architecte cloud', 'Master of Science Cloud', 'EPITECH Paris', 'À la recherche d’une alternance dès janvier 2027', 'Île-de-France', '3 000+', '2 à 3 ans', '4 semaines en entreprise, 2 semaines à l’école', 'Architecting the Invisible']) expect(text).toContain(s);
  });
  it('compétences, processus, projets, parcours et certifications sont tous rendus', () => {
    for (const s of skills) { expect(text).toContain(plain(s.name)); expect(text, s.name).toContain(plain(s.use)); }
    for (const p of processes.items) for (const s of p.steps) expect(text).toContain(s);
    for (const p of projects) { expect(text).toContain(p.title); for (const s of p.study) expect(text).toContain(plain(s.text)); }
    for (const j of journey) expect(text).toContain(j.place);
    for (const c of certifications.items) expect(text).toContain(c.name);
    for (const f of closing.facts) expect(text).toContain(plain(f.value));
  });
  it('chaque compétence et chaque processus désigne une pièce de la scène', () => {
    for (const s of skills) expect(anchorOf(s.id), s.name).toBeDefined();
    processes.items.forEach((_, i) => expect(anchorOf(`process.${i}`)).toBeDefined());
  });
  it('chaque moment du film a une ancre unique dans la page', () => {
    for (const id of [...BEAT_IDS, ...CHAPTERS.map((c) => c.id)]) expect(html.match(new RegExp(` id="${id}"`, 'g')), id).toHaveLength(id === 'hero' || BEAT_IDS.includes(id as never) || CHAPTERS.some((c) => c.id === id) ? 1 : 0);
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
