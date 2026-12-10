---
name: Teikinui Decian — Portfolio
description: Une île de Tahiti en voxels 3D, et un avion piloté par le défilement qui raconte le parcours jusqu'au contact.
colors:
  lagon-ground: "#0a2a30"
  lagon-raise: "#0f3a42"
  sable-ink: "#f6f2de"
  brume-ink: "#bdd1cb"
  lagune-ink: "#88a6a0"
  hibiscus: "#ff8a6b"
  sable-ground: "#f7f3e2"
  sable-raise: "#ece6cc"
  lagon-ink: "#10302f"
  hibiscus-light: "#c2371c"
typography:
  sans: "IBM Plex Sans Variable, Helvetica Neue, Arial, sans-serif"
  mono: "IBM Plex Mono, ui-monospace, Menlo, monospace"
  display: "clamp(2.875rem, 1.1rem + 6.6vw, 6rem)"
  headline: "clamp(2.375rem, 1.5rem + 3.4vw, 4.25rem)"
---

# Design System: Teikinui Decian — Portfolio

## Overview

**Creative North Star : « L'île et l'avion »**

Le portfolio commence à Tahiti : une île en voxels, en 3D isométrique, occupe la moitié droite du premier écran, avec des arcs corail entre ses nœuds. Un petit avion en part et sert de fil conducteur : il suit une trajectoire tracée par le défilement, laisse une traînée pointillée derrière lui et affiche une courte phrase d'histoire à chaque escale (`data-story`).

La page défile **de droite à gauche** sur une piste horizontale : accueil, interludes de nuages en voxels (« Mon histoire, dans l'ordre. »), parcours, projets, compétences, contact. L'accueil n'a ni bord ni fond propre : l'île, ses nuages et la traînée débordent sur l'interlude.

- **Parcours** : une colonne datée par étape, chacune avec un schéma SVG (réseaux, Rundeck, GLPI, etc.).
- **Projets** : une scène isométrique animée par projet (`src/components/scene/`, `src/scripts/scenes.js`), plus une page par projet.

## Rail horizontal

- `src/scripts/rail.js` : sur grand écran (≥ 861 px de large, ≥ 620 px de haut), la piste est épinglée et le défilement vertical la fait glisser (`html.rail-pinned`). Sinon (mobile, écran bas), c'est un défilement horizontal natif.
- L'avion est un SVG unique dans la piste ; la pastille d'histoire se tient dans la bande libre entre l'en-tête et les colonnes, pour ne jamais recouvrir le texte.
- Les ancres (`#projets`, nav) et le focus clavier sont convertis en position de piste par `rail.goTo`.
- Les révélations (`life.js`) mesurent après chaque déplacement de piste (événement `rail:move`).

## Colors

Palette « lagon et hibiscus » : fond sarcelle profond (sable crème en thème clair), trois niveaux d'encre, **un seul accent corail**, qui est aussi la couleur du fil.

- **Lagon** (`#0a2a30`) fond sombre ; **Sable** (`#f6f2de`) texte principal ; **Brume** et **Lagune** pour le texte secondaire et les métadonnées.
- **Hibiscus** (`#ff8a6b`, `#c2371c` en thème clair) : avion, traînée, nœuds, bouton principal. Rien d'autre.
- Filets : l'encre à 12 % d'opacité, 27–30 % pour les contours.

**Règles.** Aucun violet. Chaque valeur existe dans les deux thèmes. L'accent ne sert qu'au réseau et aux actions.

## Typography

IBM Plex Sans (variable) pour le texte, IBM Plex Mono pour les données mesurées (dates, heures Papeete/Paris). Titres légers et serrés, corps autour de 1 rem. Aucune légende sous un visuel.

## Motion & 3D

- Scène Three.js (`src/scripts/tahiti-diorama.js`) générée depuis `src/data/tahiti.js` : la même côte sert à la 3D, au repli SVG et aux tests.
- Repli SVG sans WebGL ; le contenu est entièrement lisible sans script.
- `prefers-reduced-motion` : l'avion et sa traînée sont posés d'un bloc, sans animation au défilement.

## Don'ts

- Pas de seconde couleur d'accent, pas de dégradé décoratif.
- Pas de cartes ni de cadres autour des sections : filets d'un pixel.
- Pas de budget de voxels au-delà du mobile (testé dans `tests/diorama.test.mjs`).
