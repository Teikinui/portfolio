import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const html = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
const alternance = html.split('id="alternance"')[1]?.split(/<section\b[^>]*\bid="contact"/)[0];
const contact = html.split('id="contact"')[1];

test('le rythme de l’alternance est dessiné et dit en toutes lettres', () => {
  assert.ok(alternance);
  const fig = alternance.split('data-map="rythme"')[1]?.split('</figure>')[0];
  assert.ok(fig, 'schéma du rythme');
  assert.match(fig, /<svg\b[^>]*role="img"[^>]*aria-label="[^"]*4 semaines en entreprise[^"]*2 semaines à l’école[^"]*"/);
  assert.match(alternance, /janvier 2027/);
  assert.match(alternance, /2 à 3 ans/);
});

test('les modalités sont lisibles directement, sans FAQ en doublon', () => {
  const rows = alternance.split('class="card alt-facts"')[1]?.split('</dl>')[0];
  assert.ok(rows);
  for (const [label, value] of [
    ['Début', 'Janvier 2027'],
    ['Durée', '2 à 3 ans'],
    ['Rythme', '4 semaines en entreprise, 2 à l’école'],
    ['École', 'EPITECH Paris'],
  ]) assert.ok(rows.includes(`<dt>${label}</dt><dd>${value}</dd>`), label);
  assert.doesNotMatch(alternance, /data-faq|Évry/);
  assert.match(contact, /Français, anglais B2/);
  assert.match(contact, /<dt>Permis<\/dt><dd>A et B<\/dd>/);
});

test('le lieu se dit à l’échelle de la région, sans doublon', () => {
  const altFacts = alternance.split('class="card alt-facts"')[1]?.split('</dl>')[0];
  assert.ok(altFacts, 'faits de l’alternance');
  assert.match(altFacts, /<dt>Lieu<\/dt><dd>Île-de-France<\/dd>/);
  assert.doesNotMatch(altFacts, /Basé|Évry/);
  const facts = contact.split('class="contact__facts"')[1]?.split('</dl>')[0];
  assert.ok(facts, 'faits du contact');
  assert.match(facts, /<dt>Basé en<\/dt><dd>Île-de-France<\/dd>/);
  assert.doesNotMatch(facts, /Évry/);
});

test('le contact offre e-mail, CV, LinkedIn et GitHub', () => {
  assert.ok(contact);
  assert.match(contact, /href="mailto:teikinui\.decian@gmail\.com/);
  assert.match(contact, /<a\b[^>]*\bdownload\b/);
  assert.match(contact, /href="https:\/\/www\.linkedin\.com\/in\/teikinui-decian"/);
  assert.match(contact, /href="https:\/\/github\.com\/Teikinui"/);
  assert.match(contact, /href="https:\/\/github\.com\/Teikinui\/portfolio"/);
  assert.match(contact, /href="#top"/);
});
