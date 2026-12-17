import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { certifications } from '../src/data/content.js';

const html = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
const block = html.match(/<details\b[^>]*class="credentials"[^>]*>(.*?)<\/section>/s)?.[1];

test('sept certifications, cinq cartes par organisme et cinq logos locaux', () => {
  assert.ok(block);
  assert.match(block, /<strong>7<\/strong> certifications/);
  assert.match(block, /<strong>2<\/strong> en cours/);
  const cards = block.split(/<li class="certs__card[^>]*>/).slice(1);
  assert.equal(cards.length, 5);
  const aws = cards.find((card) => card.includes('>AWS</h4>'));
  assert.ok(aws);
  assert.equal((aws.match(/>AWS Educate</g) ?? []).length, 2);
  for (const { label } of certifications) assert.equal(block.split(`>${label}<`).length, 2);
  const images = [...block.matchAll(/<img\b[^>]*\bsrc="\/portfolio\/certs\/([^"/]+)"[^>]*>/g)];
  assert.equal(images.length, 5);
  assert.equal(new Set(images.map(([, logo]) => logo)).size, 5);
  for (const [img, logo] of images) {
    assert.match(img, /\balt=""/);
    assert.match(img, /\bloading="lazy"/);
    assert.match(img, /\bwidth="44"/);
    assert.match(img, /\bheight="44"/);
    assert.ok(existsSync(new URL(`../dist/certs/${logo}`, import.meta.url)));
  }
});

test('le statut ne signale que les deux formations en cours et les cartes restent non interactives', () => {
  const pending = [...block.matchAll(/>([^<>]+)<\/(?:h4|h5)>(?:\s*<p class="certs__org">[^<]*<\/p>)?\s*<span class="certs__status">En cours<\/span>/g)].map(([, label]) => label);
  assert.deepEqual(pending, ['AWS Cloud Foundations', 'Google Cloud Computing Foundations']);
  assert.equal((block.match(/class="certs__status"/g) ?? []).length, 2);
  assert.doesNotMatch(block, /Obtenue|<a\b|\btabindex=/);
});
