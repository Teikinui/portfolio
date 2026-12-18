# Carte de l'architecture

Site statique Astro, base `/portfolio`. Le contenu est rendu au build ; le navigateur ajoute la mise en scène.

## Pages

- `src/pages/index.astro` : accueil. Il assemble les sections suivantes, dans l'ordre.
- `src/pages/projets/[id].astro` : une page par projet (`projects` dans `content.js`), avec son schéma et sa version texte dépliable.
- `src/layouts/Base.astro` : document, thème noir par défaut, classe `motion`, sprite d'icônes et canevas du fond.

## Sections (`src/components/`)

| Composant | Rôle |
|---|---|
| `SiteHeader` | En-tête en verre : ancres, CV, e-mail, thème, menu mobile |
| `Hero` | Nom, rôle, actions, cartes de preuve, frise du parcours qui monte |
| `Journey` | Cinq étapes, texte et schéma en alternance (`#parcours`) |
| `Projects` | Fenêtres de projets épinglées (`#projets`) |
| `Skills` | Onglets par famille, simulations, puces d'outils (`#competences`) |
| `Education` | Diplômes et certifications (`#formation`) |
| `Alternance` | Rythme et modalités de l'alternance (`#alternance`) |
| `Contact` | Carte de contact et pied de page (`#contact`) |
| `Diagram` | Schéma d'architecture, dispositions large et étroite |
| `Timeline` | Frise 2022 → 2030 : une rangée par période, en escalier en large, étiquettes à gauche en étroit |
| `Rhythm` | Rythme 4 semaines / 2 semaines |
| `IconSprite`, `ToolChip`, `Icon` | Icônes partagées, puce d'outil, flèches |

## Données et géométrie

- `src/data/content.js` : personne, postes, formations, parcours, projets, certifications, modalités de l’alternance.
- `src/data/maps.js` : schémas des étapes et des projets. `src/data/skills.js` : familles, simulations, faits par outil.
- `src/data/logos.js` (Simple Icons), `src/data/pictos.js`, `src/data/tool-icons.js` : icônes.
- `src/lib/diagram.js` : tracé des schémas (coudes, propagation du tracé, étiquettes). `src/lib/timeline.js` : frise (périodes du CV, rangées, bandes des deux lieux) ; un titre peut avoir une variante par disposition (`{ h, v }`, `|` coupe la ligne).

## Scripts (`src/scripts/`)

- `main.js` lance tout : Lenis, `ui.js` (thème, navigation), `linemaps.js` (tracé, paquets, train), `sequences.js` (scènes épinglées, fond par chapitre), `skills.js` (onglets, simulations), puis `sky.js` (fond de particules, chargé à part).
- Chaque section porte `data-sky` (formation du fond), `data-sky-dim`, `data-sky-x`, `data-sky-y`.
- Taille réelle du texte des schémas : `linemaps.js` pose `--lm-k` = largeur de mise en page / largeur du `viewBox`, lue sur le ResizeObserver et jamais sur `getBoundingClientRect()` (la carte de la frise et les fenêtres de projets sont réduites par transformation).

## Styles (`src/styles/`)

`global.css` (jetons, base, verre, boutons, en-tête), `diagram.css` (schémas, frise, rythme), `home.css` (sections), `project-detail.css`.

## Tests (`tests/`)

`npm test` construit le site puis vérifie le HTML produit (`dist/`) et la géométrie des schémas (`diagram.test.mjs`).
