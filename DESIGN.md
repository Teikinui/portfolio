---
name: Teikinui Decian — Portfolio
description: Un film monochrome de particules, puis une page éditoriale nette, pour un apprenti architecte cloud.
colors:
  night-ground: "#0b0c0e"
  bone-ink: "#ecebe6"
  ash-ink: "#a3a29c"
  dust-ink: "#87867f"
  paper-ground: "#efeee9"
  carbon-ink: "#0f1012"
  graphite-ink: "#4a4945"
  pencil-ink: "#6b6a65"
typography:
  display:
    fontFamily: "Host Grotesk Variable, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(2.875rem, 1.1rem + 6.6vw, 6rem)"
    fontWeight: 300
    lineHeight: 0.95
    letterSpacing: "-0.038em"
  headline:
    fontFamily: "Host Grotesk Variable, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(2.375rem, 1.5rem + 3.4vw, 4.25rem)"
    fontWeight: 300
    lineHeight: 1
    letterSpacing: "-0.034em"
  title:
    fontFamily: "Host Grotesk Variable, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(1.625rem, 1.3rem + 1.3vw, 2.375rem)"
    fontWeight: 340
    lineHeight: 1.08
    letterSpacing: "-0.026em"
  lede:
    fontFamily: "Host Grotesk Variable, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(1.1875rem, 1.08rem + 0.45vw, 1.4375rem)"
    fontWeight: 340
    lineHeight: 1.42
    letterSpacing: "-0.012em"
  body:
    fontFamily: "Host Grotesk Variable, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(1rem, 0.97rem + 0.15vw, 1.0625rem)"
    fontWeight: 380
    lineHeight: 1.55
  label:
    fontFamily: "Geist Mono Variable, ui-monospace, Menlo, monospace"
    fontSize: "0.6875rem"
    fontWeight: 420
    letterSpacing: "0.06em"
rounded:
  edge: "2px"
  pastille: "999px"
spacing:
  gutter: "clamp(16px, 1.8vw, 28px)"
  margin: "clamp(20px, 3.6vw, 56px)"
  section: "clamp(104px, 17vh, 200px)"
components:
  button-solid:
    backgroundColor: "{colors.bone-ink}"
    textColor: "{colors.night-ground}"
    rounded: "{rounded.edge}"
    padding: "0 22px"
    height: "48px"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.bone-ink}"
    rounded: "{rounded.edge}"
    padding: "0 22px"
    height: "48px"
  button-next:
    backgroundColor: "{colors.night-ground}"
    textColor: "{colors.bone-ink}"
    rounded: "{rounded.pastille}"
    padding: "0 22px"
    height: "48px"
  nav-mail:
    backgroundColor: "{colors.bone-ink}"
    textColor: "{colors.night-ground}"
    rounded: "{rounded.edge}"
    padding: "0 16px"
    height: "44px"
---

# Design System: Teikinui Decian — Portfolio

## Overview

**Creative North Star: "Le champ éclairé"**

Une seule matière, la lumière d'un nuage de points, raconte le travail : un champ ondulant se resserre en porte d'accès, puis en grille de serveurs, puis en pile d'infrastructure. Tout le reste de la page se tient en retrait de ce film : encre sur fond, filets d'un pixel, typographie légère, aucune couleur d'accent. L'emphase vient de la lumière et de la graisse, jamais d'une teinte.

La densité est éditoriale : de grandes marges, une grille de 12 colonnes, des sections séparées par des filets plutôt que par des boîtes. Le mouvement est lent et continu (ondes, flux de particules, paquets le long des schémas) ; rien ne rebondit, rien ne clignote sans mesurer quelque chose de réel.

**Key Characteristics:**
- Monochrome strict, deux thèmes symétriques (nuit / papier) avec bascule.
- Un seul objet WebGL, piloté par le défilement, avec des paliers entre les scènes.
- Host Grotesk en graisse 300 pour l'affichage, mono réservée aux données mesurées.
- Formes à angles nets (2px) ; la seule pastille est « Suivant ».
- Des schémas dessinés en traits fins sur le fond même de la page, sans carte.

## Colors

Encre et fond, rien d'autre : la hiérarchie passe par trois niveaux d'encre.

### Neutral
- **Night Ground** (night-ground) : fond du thème sombre, page entière et canvas.
- **Bone Ink** (bone-ink) : texte principal sombre, particules, bouton plein.
- **Ash Ink** (ash-ink) : texte secondaire (ledes, corps, lignes douces des titres).
- **Dust Ink** (dust-ink) : métadonnées, outils, télémétrie ; réglé pour tenir AA sur Night Ground.
- **Paper Ground** (paper-ground) : fond du thème clair.
- **Carbon Ink** (carbon-ink) : texte et particules du thème clair.
- **Graphite Ink** (graphite-ink) et **Pencil Ink** (pencil-ink) : encres secondaire et tertiaire du thème clair.
- Les filets sont l'encre à 11–12 % d'opacité (`--line`), 24–28 % pour les contours (`--line-2`).

### Named Rules
**The No-Accent Rule.** Aucune couleur d'accent, nulle part. Si quelque chose doit ressortir, il gagne de la lumière (encre plus claire) ou de la graisse, pas une teinte.

**The Two-Grounds Rule.** Chaque valeur existe dans les deux thèmes ; un ajout qui ne fonctionne que dans l'un des deux n'est pas terminé.

## Typography

**Display Font:** Host Grotesk Variable (avec Helvetica Neue, Arial)
**Body Font:** Host Grotesk Variable
**Label/Mono Font:** Geist Mono Variable (avec ui-monospace)

**Character:** Une grotesque légère et serrée qui se lit comme une voix calme ; la mono n'apparaît que là où un chiffre est mesuré.

### Hierarchy
- **Display** (300, jusqu'à 6rem, 0.95) : titre du profil et appel de contact. Deux lignes, la seconde en Ash Ink.
- **Headline** (300, jusqu'à 4.25rem, 1) : titres des scènes et des sections.
- **Title** (340, jusqu'à 2.375rem, 1.08) : postes, projets, diplômes.
- **Lede** (340, jusqu'à 1.4375rem, 1.42) : paragraphe d'une scène, 44ch max.
- **Body** (380, ~1rem, 1.55) : texte courant, 52–60ch.
- **Label** (Geist Mono 420, 0.6875rem, 0.06em, capitales, chiffres tabulaires) : heures, dates, index de scène, temps de chargement.

### Named Rules
**The Measured-Mono Rule.** La mono est réservée aux valeurs mesurées ou datées. Elle ne sert jamais de costume « technique » ni d'étiquette au-dessus d'un titre.

**The Light-Weight Rule.** L'affichage reste à 300 ; l'emphase dans un paragraphe passe à 420 et à l'encre principale, jamais au gras.

## Layout

Conteneur de 1600px max, marges fluides (spacing.margin), grille de 12 colonnes (gouttière spacing.gutter). Les sections s'ouvrent par un en-tête titre / phrase (colonnes 1–6 et 8–12) fermé par un filet, puis des rangées séparées par des filets. Le film occupe 400svh avec une scène collante de 100svh ; le texte de scène est ancré en bas à gauche, la barre de progression en 4 segments sous l'en-tête, la télémétrie sur un filet pleine largeur en bas.

Sous 860px, tout passe en une colonne, les dates de poste suivent l'employeur et les schémas basculent sur un tracé vertical dédié. Sous 960px, la navigation se réduit au bouton e-mail et au thème ; sous 560px le rôle disparaît de la marque.

## Elevation & Depth

Aucune ombre. La profondeur vit dans le film : taille et luminosité des points selon la distance, mélange additif en sombre, normal en clair. Hors du film, la page est plate ; seul l'en-tête prend un voile flouté une fois le film passé.

**The Flat-Page Rule.** Rien ne se soulève au-dessus du fond : ni carte, ni panneau surélevé, ni ombre portée.

## Shapes

Angles nets à 2px sur les boutons, le bouton de thème, les nœuds des schémas et le portrait. Seule la pastille « Suivant » est entièrement arrondie, comme une commande de lecture. Les séparations sont des filets d'un pixel.

## Components

### Buttons
- **Shape:** angles nets (2px), hauteur 48px (44px dans l'en-tête).
- **Solid:** Bone Ink sur Night Ground (inversé en clair).
- **Outline:** fond transparent, contour `--line-2`.
- **Hover / Focus:** l'encre remplit le bouton depuis le centre (0.55s, ease-out expo) ; focus en contour 1.5px décalé de 4px.

### Navigation
- Marque à gauche (nom + rôle en Dust Ink), ancres Parcours / Projets / Compétences / CV, bouton plein « Écrire un e-mail » à droite, bascule de thème carrée. L'ancre courante passe en encre principale.

### Film (signature)
- Un nuage de 16 000 points (7 000 sur petit écran) qui passe d'un champ ondulant à une porte traversée par un flux, à une grille de 4 × 3 serveurs, puis à trois plateaux reliés par des colonnes de flux. Paliers entre scènes, rotation lente, réaction légère au pointeur.

### Schémas de projets
- Traits fins sur le fond de la page entre deux filets ; nœuds rectangulaires à 2px, le nœud clé contouré en encre pleine ; des paquets lumineux parcourent les liaisons tant que le schéma est visible.

## Do's and Don'ts

### Do:
- **Do** tirer chaque titre de scène d'un fait réel du CV (chiffre, outil, employeur).
- **Do** garder la mono pour les heures, dates, index et temps de chargement.
- **Do** séparer par des filets d'un pixel plutôt que par des fonds ou des boîtes.
- **Do** tester chaque ajout dans les deux thèmes et sous 400px.

### Don't:
- **Don't** ajouter une couleur d'accent, un dégradé de texte ou une lueur.
- **Don't** utiliser des cartes, des pilules ou des panneaux surélevés (seule exception : la pastille « Suivant »).
- **Don't** poser une étiquette ou une date au-dessus d'un titre.
- **Don't** utiliser des glyphes Unicode comme icônes ; les flèches sont des SVG au trait de 1.3.
