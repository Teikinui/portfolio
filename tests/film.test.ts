import { describe, expect, it } from 'vitest';
import { domains, projects } from '../src/content/portfolio';
import { at, BEAT_IDS, BEATS, CHAPTERS, FILM_LENGTH, homelabAt, homelabStep, HOMELAB_STEPS, landing, LANDINGS } from '../src/experience/chapters';
import { buildTimeline, cameraAt, formationAt, requestAt, state, STEPS } from '../src/experience/director';
import type { Pose } from '../src/experience/track';

const pose = (): Pose => ({ pos: [0, 0, 0], look: [0, 0, 0], fov: 34, roll: 0 });
const inBeat = (p: number) => Object.values(BEATS).some(([a, b]) => p >= a - 1e-9 && p <= b + 1e-9);

describe('découpage', () => {
  it('le film dure entre 24 et 30 hauteurs d’écran', () => {
    expect(FILM_LENGTH.desktop).toBeGreaterThanOrEqual(24); expect(FILM_LENGTH.desktop).toBeLessThanOrEqual(30);
    expect(FILM_LENGTH.mobile).toBeGreaterThanOrEqual(22);
  });
  it('les chapitres couvrent tout le défilement, sans trou ni recouvrement', () => {
    expect(CHAPTERS[0].from).toBe(0);
    expect(CHAPTERS.at(-1)!.to).toBe(100);
    for (let i = 1; i < CHAPTERS.length; i++) expect(CHAPTERS[i].from).toBeCloseTo(CHAPTERS[i - 1].to, 9);
  });
  it('deux textes ne sont jamais posés en même temps', () => {
    for (let i = 1; i < BEAT_IDS.length; i++) expect(BEATS[BEAT_IDS[i]][0]).toBeGreaterThanOrEqual(BEATS[BEAT_IDS[i - 1]][1]);
  });
  it('aucun passage sans texte ne dépasse une hauteur d’écran', () => {
    for (let i = 1; i < BEAT_IDS.length; i++) expect(((BEATS[BEAT_IDS[i]][0] - BEATS[BEAT_IDS[i - 1]][1]) / 100) * (FILM_LENGTH.desktop - 1), BEAT_IDS[i]).toBeLessThanOrEqual(1);
  });
  it('chaque domaine, chaque projet et chaque chapitre a son adresse, qui arrive sur un texte', () => {
    for (const id of [...Object.keys(domains), ...projects.map((p) => p.id), ...CHAPTERS.map((c) => c.id)]) expect(landing(id), id).toBeDefined();
    for (const [id, p] of Object.entries(LANDINGS)) expect(inBeat(p), id).toBe(true);
    expect(landing('inconnu')).toBeUndefined();
  });
  it('les six étapes du Home Lab se suivent', () => {
    for (let i = 0; i < HOMELAB_STEPS; i++) expect(homelabStep(homelabAt(i))).toBe(i);
    expect(homelabStep(at('homelab', 0.07))).toBe(0);
  });
});

describe('plan-séquence', () => {
  it('une transformation finit avant que la suivante commence', () => {
    for (let i = 1; i < STEPS.length; i++) expect(STEPS[i].from, STEPS[i].id).toBeGreaterThanOrEqual(STEPS[i - 1].to);
  });
  it('chaque transformation part de la formation déjà en place', () => {
    for (let p = 0.01; p <= 100; p += 0.01) {
      const a = formationAt(p - 0.01), b = formationAt(p);
      if (b.to !== a.to) { expect(b.from).toBe(a.to); expect(a.mix).toBeCloseTo(1, 6); }
    }
  });
  it.each([['paysage', false], ['portrait', true]] as const)('la caméra ne saute jamais (%s)', (_, portrait) => {
    // Vitesse rapportée à la distance du sujet : c'est elle que l'œil perçoit, pas les mètres de scène
    const a = pose(), b = pose(), dp = 0.02;
    let last = -1;
    cameraAt(0, a, portrait);
    for (let p = dp; p <= 100; p += dp) {
      cameraAt(p, b, portrait);
      const dist = Math.hypot(...b.pos.map((v, i) => v - b.look[i])), speed = Math.hypot(...b.pos.map((v, i) => v - a.pos[i])) / dp / dist;
      expect([...b.pos, ...b.look, b.fov].every(Number.isFinite)).toBe(true);
      expect(speed, `vitesse à ${p.toFixed(2)}`).toBeLessThan(2);
      if (last >= 0) expect(Math.abs(speed - last), `à-coup à ${p.toFixed(2)}`).toBeLessThan(0.18);
      last = speed; a.pos = [...b.pos];
    }
  });
  it('la requête ne se téléporte pas à l’intérieur d’un même trajet', () => {
    const cam = pose(); let last: number[] | null = null;
    for (let p = 0; p <= 100; p += 0.02) {
      cameraAt(p, cam); const r = requestAt(p, cam.pos[2]);
      if (r && last) expect(Math.hypot(r.at.x - last[0], r.at.y - last[1], r.at.z - last[2]), `à ${p.toFixed(2)}`).toBeLessThan(2.5);
      last = r ? [r.at.x, r.at.y, r.at.z] : null;
    }
  });
  it('le film rejoué à l’envers repasse par les mêmes états', () => {
    const tl = buildTimeline();
    const snap = () => JSON.stringify(state, (k, v) => (k === '_gsap' ? undefined : typeof v === 'number' ? Math.round(v * 1e4) / 1e4 : v));
    const stops = Array.from({ length: 41 }, (_, i) => i * 2.5), seen = new Map<number, string>();
    for (const p of stops) { tl.time(p); seen.set(p, snap()); }
    for (const p of stops.toReversed()) { tl.time(p); expect(snap(), `à ${p}`).toBe(seen.get(p)); }
  });
});
