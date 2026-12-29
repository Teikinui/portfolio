/**
 * Le montage du film. Une ligne par temps, en hauteurs d'écran :
 * [ identifiant, durée de la transition qui le précède, durée pendant laquelle le texte est posé ].
 * Tout le reste (caméra, lumière, formations, navigation) se cale sur ces temps : on peut
 * allonger une lecture ou raccourcir une transition ici sans retoucher la mise en scène.
 */
const CUT = [
  ['hero', 0, 0.5],
  ['school', 0.85, 0.85],
  ['award', 0.5, 0.65],
  ['cloud', 0.6, 1.0],
  ['systems', 0.5, 1.2],
  ['security', 0.5, 0.95],
  ['figure', 0.5, 0.65],
  ['automation', 0.55, 0.9],
  ['process', 0.1, 1.05],
  ['ai', 0.5, 0.95],
  ['homelab', 0.55, 2.35],
  ['ansible', 0.42, 0.85],
  ['jobboard', 0.45, 0.75],
  ['memoire', 0.45, 0.85],
  ['certifications', 0.45, 0.65],
  ['bts', 0.6, 0.65],
  ['edt', 0.3, 0.5],
  ['csc', 0.28, 0.5],
  ['gouv', 0.3, 0.7],
  ['paris', 0.5, 0.7],
  ['contact', 0.75, 0.45],
] as const;
export type BeatId = (typeof CUT)[number][0];

const SCROLL = CUT.reduce((s, [, gap, hold]) => s + gap + hold, 0);
/** Longueur totale en hauteurs d'écran. Sur téléphone, un geste parcourt plus : le film est un peu plus court. */
export const FILM_LENGTH = { desktop: Math.round((SCROLL + 1) * 10) / 10, mobile: 24 };

export const BEATS = {} as Record<BeatId, [number, number]>;
export const BEAT_IDS = CUT.map((c) => c[0]) as BeatId[];
{
  let t = 0;
  for (const [id, gap, hold] of CUT) { const a = t + gap, b = a + hold; BEATS[id] = [(a / SCROLL) * 100, (b / SCROLL) * 100]; t = b; }
}

/**
 * Position dans le film, relative à un temps : 0 = le texte arrive, 1 = il s'en va.
 * En dessous de 0, on est dans la transition d'avant ; au-dessus de 1, dans celle d'après.
 */
export function at(id: BeatId, u: number) {
  const i = BEAT_IDS.indexOf(id), [a, b] = BEATS[id];
  if (u < 0) { const prev = i ? BEATS[BEAT_IDS[i - 1]][1] : 0; return Math.max(0, a + u * (a - prev)); }
  if (u > 1) { const next = i < BEAT_IDS.length - 1 ? BEATS[BEAT_IDS[i + 1]][0] : 100; return Math.min(100, b + (u - 1) * (next - b)); }
  return a + (b - a) * u;
}

const chapter = (id: string, n: string, label: string, first: BeatId, last: BeatId, land?: number) => ({
  id, n, label,
  from: first === 'hero' ? 0 : at(first, -0.5), to: last === 'contact' ? 100 : at(last, 1.5), land: land ?? at(first, 0.5),
});
export const CHAPTERS = [
  chapter('identity', '01', 'Identity', 'hero', 'hero', 0),
  chapter('epitech', '02', 'EPITECH', 'school', 'award'),
  chapter('expertise', '03', 'Expertise', 'cloud', 'ai'),
  chapter('projects', '04', 'Projects', 'homelab', 'memoire', at('homelab', 0.07)),
  chapter('certifications', '05', 'Certifications', 'certifications', 'certifications'),
  chapter('journey', '06', 'Journey', 'bts', 'paris'),
  chapter('contact', '07', 'Contact', 'contact', 'contact', 100),
];
export type ChapterId = 'identity' | 'epitech' | 'expertise' | 'projects' | 'certifications' | 'journey' | 'contact';

/** Chaque domaine, chaque projet et chaque étape a sa propre adresse (#systems, #homelab, #gouv…). */
export const LANDINGS: Record<string, number> = {
  ...Object.fromEntries(BEAT_IDS.map((id) => [id, at(id, id === 'homelab' ? 0.07 : 0.5)])),
  ...Object.fromEntries(CHAPTERS.map((c) => [c.id, c.land])),
};
export const landing = (hash: string) => LANDINGS[hash] as number | undefined;

/** Étapes du Home Lab : la requête avance d'un nœud à l'autre pendant que le texte reste en place. */
export const HOMELAB_STEPS = 6;
/** Les étapes s'arrêtent avant la fin du temps : la dernière se lit avant que le texte ne s'efface. */
const FIRST = 0.12, STEP = 0.8 / HOMELAB_STEPS;
export const HOMELAB_STEP = (BEATS.homelab[1] - BEATS.homelab[0]) * STEP;
export const homelabStep = (p: number) => {
  const [a, b] = BEATS.homelab, u = (p - a) / (b - a);
  return Math.max(0, Math.min(HOMELAB_STEPS - 1, Math.floor((u - FIRST) / STEP + 1e-9)));
};
export const homelabAt = (step: number) => at('homelab', FIRST + STEP * (step + 0.5));
