import { describe, expect, it } from 'vitest';
import users from '../src/experience/data/users.json';
import headline from '../src/content/headline.json';
import { buildModel, MODEL_IDS } from '../src/experience/sets';
import { onLand, PAPEETE } from '../src/experience/island';
import { W } from '../src/experience/world';
import { TIERS } from '../src/experience/quality';
import { buildFormations, FORMATION_IDS, packFormations } from '../src/experience/swarm/formations';

describe('chiffre clé', () => {
  it('une pièce par utilisateur, et le même nombre dans le texte', () => {
    expect(users.cells.length / 2).toBe(headline.usersCount);
    expect(Number(headline.users.replace(/\D/g, ''))).toBe(headline.usersCount);
  });
});

describe.each(Object.values(TIERS))('matière, qualité $tier', ({ blocks, density }) => {
  const all = buildFormations(blocks, density);
  it('garde exactement le même nombre de blocs dans toutes les formations', () => {
    expect(all).toHaveLength(FORMATION_IDS.length);
    all.forEach((f, i) => expect(f.length, FORMATION_IDS[i]).toBe(blocks));
  });
  it('ne contient aucune valeur invalide', () => {
    const { data } = packFormations(all);
    expect(data.every(Number.isFinite)).toBe(true);
  });
});

describe.each([['complets', true], ['allégés', false]] as const)('décors %s', (_, fine) => {
  it.each(MODEL_IDS)('%s est une géométrie valide', (id) => {
    const m = buildModel(id, fine);
    for (const g of [m.solid, m.glass]) {
      if (!g) continue;
      const n = g.position.length / 3;
      expect(n).toBeGreaterThan(0);
      expect(g.position.every(Number.isFinite)).toBe(true);
      expect(g.index.every((i) => i < n)).toBe(true);
    }
    if (m.instances) expect(m.instances.every(Number.isFinite)).toBe(true);
  });
});

describe('ouverture', () => {
  it('les maisons sont sur la plaine côtière, jamais dans la mer ni dans la montagne', () => {
    const town = buildFormations(3060, 1)[0].filter((b) => b.keep), { at: [ox, , oz], s, r } = W.home;
    expect(town.length).toBeGreaterThan(200);
    for (const { p } of town) {
      const X = (p[0] - ox) / s, Z = (p[2] - oz) / s, x = X * Math.cos(r) - Z * Math.sin(r), z = X * Math.sin(r) + Z * Math.cos(r);
      expect(onLand(0, x, z)).toBe(true); expect(onLand(1, x, z)).toBe(false);
    }
  });
  it('Papeete est sur la côte nord-ouest', () => { expect(PAPEETE.x).toBeLessThan(0); expect(PAPEETE.z).toBeLessThan(0); });
});
