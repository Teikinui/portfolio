// La frise du parcours, de 2022 à 2030 : une rangée par période, dans l'ordre du CV.
// En large, l'étiquette part du début de sa barre et les rangées descendent en escalier, de Tahiti à Paris.
// En étroit, les étiquettes s'alignent à gauche et chaque barre garde sa place dans le temps.
// Les dates viennent du CV ; une formation datée à l'année se place sur l'année scolaire.
export const periods = [
  { id: 'bts', lane: 'edu', from: 2022 + 8 / 12, to: 2024.5, label: 'BTS SIO, option SISR', sub: 'La Mennais, Tahiti · 2022\u00a0– 2024' },
  { id: 'edt', lane: 'job', from: 2023 + 4 / 12, to: 2023 + 6 / 12, label: 'Électricité de Tahiti', sub: 'Mai\u00a0– juin 2023' },
  { id: 'csc', lane: 'job', from: 2024, to: 2024 + 2 / 12, label: 'Chang Sang Consulting', sub: 'Janv.\u00a0– févr. 2024' },
  { id: 'gouv', lane: 'job', from: 2024 + 10 / 12, to: 2026 + 8 / 12, label: { h: 'Gouvernement de la Polynésie française', v: 'Gouvernement de la|Polynésie française' }, sub: 'Nov. 2024\u00a0– août 2026' },
  { id: 'epitech', lane: 'edu', from: 2026 + 8 / 12, to: 2029.5, label: 'Master of Science Cloud', sub: 'EPITECH Paris · 2026\u00a0– 2029 · en cours', current: true },
  { id: 'alternance', lane: 'job', from: 2027, to: 2029, upTo: 2030, label: 'Alternance, architecte cloud', sub: 'Dès janvier 2027 · 2 à 3 ans', next: true },
];

const START = 2022, END = 2030, MOVE = 2026 + 8 / 12; // départ pour Paris, après le poste au Gouvernement
const ICONS = { edu: 'graduation', job: 'building' };
const round = (n) => Math.round(n * 10) / 10;
// Une valeur peut dépendre de la disposition : { h: …, v: … }.
const pick = (value, layout) => (value && typeof value === 'object' ? value[layout] ?? value.h : value);
// Avancement du tracé (0 → 1) à une date donnée.
export const progressAt = (year) => Math.round(((year - 2022.5) / (END - 2022.5)) * 1000) / 1000;

// Mesures en unités du dessin. pitch : écart entre deux rangées ; line : place d'une ligne de titre en plus.
// Le texte garde sa taille réelle (voir --lm-k) : ces écarts tiennent jusqu'à l'échelle la plus petite de chaque disposition.
const GEO = {
  h: { w: 1200, x0: 40, scale: 140, top: 72, pitch: 68, line: 22, half: 5, icon: 18, gap: 9, pad: 5 },
  v: { w: 360, x0: 30, scale: 38, top: 58, pitch: 66, line: 21, half: 4, icon: 14, gap: 10, pad: 4 },
};

export function timeline(layout = 'h') {
  const h = layout === 'h';
  const g = GEO[layout];
  const t = (year) => round(g.x0 + (year - START) * g.scale);
  // Rangées : un pas fixe, plus une ligne quand le titre en compte deux.
  const titles = periods.map((p) => String(pick(p.label, layout)).split('|'));
  const ys = titles.reduce((acc, lines, i) => [...acc, i === 0 ? g.top : acc[i - 1] + g.pitch + (lines.length - 1) * g.line], []);
  const axis = ys.at(-1) + (h ? 32 : 28);

  const bars = periods.map((p, i) => {
    const y = ys[i];
    const x1 = t(p.from), x2 = t(p.to);
    const icon = { x: round(x1 - g.half - g.pad - g.icon / 2), y, size: g.icon };
    return {
      ...p,
      y,
      title: titles[i],
      icon: ICONS[p.lane],
      mark: icon,
      d: `M${x1} ${y} L${x2} ${y}`,
      ext: p.upTo ? `M${x2} ${y} L${t(p.upTo)} ${y}` : null,
      t0: progressAt(p.from), ld: Math.max(progressAt(p.to) - progressAt(p.from), 0.02),
      at: progressAt(p.from),
      start: [x1, y],
      // L'étiquette se pose au-dessus de la barre : en large, alignée sur l'icône ; en étroit, sur la marge.
      text: { x: h ? round(icon.x - g.icon / 2) : 16, y: y - g.gap },
    };
  });

  const years = Array.from({ length: END - START + 1 }, (_, i) => {
    const year = START + i;
    return { year, x: t(year), label: h || year % 2 === 0 };
  });
  const move = t(MOVE);
  // Les deux lieux. En large : deux bandes et leurs noms de part et d'autre du départ, en haut.
  // En étroit : les étiquettes sont à gauche, donc pas de bandes ; les noms se lisent sous l'axe.
  const zones = h
    ? {
        bands: [
          { x: 12, y: 8, w: round(move - 12), hgt: axis - 8 },
          { x: move, y: 8, w: round(g.w - 12 - move), hgt: axis - 8 },
        ],
        labels: [
          { label: 'Polynésie française', x: round(move - 14), y: 30, anchor: 'end' },
          { label: 'Île-de-France', x: round(move + 14), y: 30, anchor: 'start' },
        ],
        line: { x1: move, y1: 8, x2: move, y2: axis },
      }
    : {
        bands: [],
        labels: [
          { label: 'Polynésie française', x: round(move - 9), y: axis + 50, anchor: 'end' },
          { label: 'Île-de-France', x: round(move + 9), y: axis + 50, anchor: 'start' },
        ],
        line: { x1: move, y1: axis - 6, x2: move, y2: axis + 56 },
      };

  return {
    layout,
    viewBox: [0, 0, g.w, h ? axis + 38 : axis + 62],
    bars,
    years,
    axis: { d: `M${t(START) - 16} ${axis} L${t(END) + 16} ${axis}`, y: axis },
    zones,
    move,
  };
}
