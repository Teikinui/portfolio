import { test } from 'node:test';
import assert from 'node:assert/strict';
import { flightSample, FLIGHT_SPAN } from '../src/scripts/skills-flight-path.js';

test('la progression du survol traverse les cinq mondes sans saut ni retour arrière', () => {
  assert.equal(FLIGHT_SPAN, 5);
  let previous = flightSample(0);
  assert.equal(previous.world, 0);
  for (let i = 1; i <= 500; i++) {
    const next = flightSample(i / 100);
    assert.ok(next.z <= previous.z, `retour au point ${i}`);
    assert.ok(Math.abs(next.x - previous.x) < 0.12, `décrochage au point ${i}`);
    assert.ok(Math.abs(next.y - previous.y) < 0.08, `saut de hauteur au point ${i}`);
    previous = next;
  }
  assert.equal(previous.world, 4);
  assert.equal(flightSample(-3).world, 0);
  assert.equal(flightSample(50).world, 4);
});
