// Schémas d'architecture et frise du parcours : géométrie pure, sans navigateur.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderMap } from '../src/lib/diagram.js';
import { timeline, periods } from '../src/lib/timeline.js';
import { stepMaps, projectMaps } from '../src/data/maps.js';
import { families } from '../src/data/skills.js';
import { logos } from '../src/data/logos.js';
import { pictos } from '../src/data/pictos.js';
import { toolIcons } from '../src/data/tool-icons.js';

const specs = [...Object.values(stepMaps), ...Object.values(projectMaps), ...families.map((f) => f.map)];
const icons = new Set([...Object.keys(logos), ...Object.keys(pictos)]);
const straight = ([x1, y1], [x2, y2]) => {
  const dx = Math.abs(x2 - x1), dy = Math.abs(y2 - y1);
  return dx < 0.01 || dy < 0.01 || Math.abs(dx - dy) < 0.01;
};

test('chaque schéma se trace à l’horizontale, à la verticale ou à 45°, dans les deux dispositions', () => {
  assert.ok(specs.length >= 14);
  for (const spec of specs) {
    for (const layout of ['h', 'v']) {
      const m = renderMap(spec, layout);
      const name = `${spec.id}/${layout}`;
      const [, , w, h] = m.viewBox;
      assert.ok(m.lines.length > 0, `${name} : au moins un lien`);
      for (const line of m.lines) {
        assert.match(line.d, /^M[\d.\- ,QL]+$/, `${name} : tracé ${line.id}`);
        for (let i = 1; i < line.points.length; i++) assert.ok(straight(line.points[i - 1], line.points[i]), `${name} : segment oblique sur ${line.id}`);
        for (const [x, y] of line.points) assert.ok(x >= 0 && x <= w && y >= 0 && y <= h, `${name} : point hors cadre (${x}, ${y})`);
        const ats = line.stops.map((s) => s.at);
        assert.deepEqual(ats, [...ats].sort((a, b) => a - b), `${name} : nœuds dans l’ordre sur ${line.id}`);
      }
      for (const n of m.nodes) {
        assert.ok(n.label.length > 0 && n.label.every(Boolean), `${name} : nom du nœud ${n.id}`);
        assert.ok(n.x - 22 >= 0 && n.x + 22 <= w && n.y - 22 >= 0 && n.y + 22 <= h, `${name} : tuile hors cadre ${n.id}`);
        assert.ok(n.icon && icons.has(n.icon), `${name} : icône inconnue pour ${n.id} (${n.icon})`);
      }
      for (const g of m.groups) assert.ok(g.x >= 0 && g.y >= 0 && g.x + g.w <= w && g.y + g.h <= h, `${name} : groupe hors cadre ${g.label}`);
    }
  }
});

test('deux tuiles d’un même schéma ne se chevauchent jamais', () => {
  for (const spec of specs) {
    for (const layout of ['h', 'v']) {
      const nodes = renderMap(spec, layout).nodes;
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i], b = nodes[j];
          assert.ok(Math.abs(a.x - b.x) >= 52 || Math.abs(a.y - b.y) >= 52, `${spec.id}/${layout} : ${a.id} et ${b.id} se chevauchent`);
        }
      }
    }
  }
});

test('le schéma du Gouvernement s’ouvre sur les agents passés en Zero Trust', () => {
  for (const layout of ['h', 'v']) {
    const m = renderMap(stepMaps.gouv, layout);
    const first = [...m.nodes].sort((a, b) => a.y - b.y || a.x - b.x)[0];
    assert.equal(first.id, 'agents', `${layout} : premier nœud lu`);
    assert.deepEqual(m.lines[0].stops.map((s) => s.id), ['agents', 'entra', 'zt', 'apps'], `${layout} : premier lien`);
  }
  assert.match(stepMaps.gouv.label, /^Schéma en trois blocs\. Accès : plus de 3\s000 agents s’identifient/);
});

test('la frise suit le CV : six périodes dans l’ordre, l’alternance en dernier', () => {
  assert.deepEqual(periods.map((p) => p.id), ['bts', 'edt', 'csc', 'gouv', 'epitech', 'alternance']);
  const starts = periods.map((p) => p.from);
  assert.deepEqual(starts, [...starts].sort((a, b) => a - b));
  assert.ok(periods.find((p) => p.id === 'alternance').next);
  for (const layout of ['h', 'v']) {
    const m = timeline(layout);
    const [, , w, h] = m.viewBox;
    for (const b of m.bars) {
      for (const n of b.d.match(/-?\d+(\.\d+)?/g).map(Number)) assert.ok(n >= 0 && n <= Math.max(w, h), `${layout} : barre ${b.id} hors cadre`);
      assert.ok(b.text.x >= 0 && b.text.x <= w && b.text.y >= 0 && b.text.y <= h, `${layout} : étiquette ${b.id} hors cadre`);
    }
  }
});

test('la frise donne une rangée par période, l’étiquette au-dessus de sa barre', () => {
  for (const layout of ['h', 'v']) {
    const m = timeline(layout);
    const ys = m.bars.map((b) => b.y);
    assert.deepEqual(ys, [...ys].sort((a, b) => a - b), `${layout} : rangées dans l’ordre du CV`);
    assert.equal(new Set(ys).size, ys.length, `${layout} : une rangée par période`);
    for (const b of m.bars) {
      assert.ok(b.text.y < b.y, `${layout} : étiquette au-dessus de la barre ${b.id}`);
      assert.ok(['graduation', 'building'].includes(b.icon), `${layout} : icône de ${b.id}`);
    }
  }
  // En large, chaque étiquette commence là où sa barre commence : on ne peut pas se tromper de barre.
  for (const b of timeline('h').bars) assert.ok(Math.abs(b.text.x - b.start[0]) <= 30, `h : étiquette de ${b.id} alignée sur sa barre`);
  assert.equal(periods.find((p) => p.id === 'epitech').from, 2026 + 8 / 12, 'master depuis septembre 2026, comme le CV');
});

test('chaque outil cité dans le parcours a son icône', () => {
  for (const [tool, icon] of Object.entries(toolIcons)) assert.ok(icons.has(icon), `${tool} → ${icon}`);
});
