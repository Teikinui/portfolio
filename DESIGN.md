---
name: Teikinui Decian — Portfolio
description: Une page noire et vivante où le parcours et le travail se lisent comme une documentation d'architecture cloud.
colors:
  night-ground: "#0b0c0e"
  night-raised: "#111216"
  bone-ink: "#ecebe6"
  ash-ink: "#a3a29c"
  dust-ink: "#8a8983"
  signal-blue: "#7db8ff"
  refusal-red: "#ff7b72"
  tile-night: "#16171b"
  porcelain: "#f4f2ec"
  paper-ground: "#efeee9"
  paper-raised: "#e6e5df"
  carbon-ink: "#0f1012"
  graphite-ink: "#4a4945"
  pencil-ink: "#64635e"
  signal-blue-paper: "#1d5fb4"
  refusal-red-paper: "#c23b2f"
  tile-paper: "#fbfaf6"
typography:
  display:
    fontFamily: "Host Grotesk Variable, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(3.25rem, 1.1rem + 7vw, 6rem)"
    fontWeight: 600
    lineHeight: 0.95
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Host Grotesk Variable, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(2.375rem, 1.35rem + 3.3vw, 4.25rem)"
    fontWeight: 600
    lineHeight: 1.02
    letterSpacing: "-0.035em"
  title:
    fontFamily: "Host Grotesk Variable, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(1.5rem, 1.15rem + 1.2vw, 2.25rem)"
    fontWeight: 560
    lineHeight: 1.08
    letterSpacing: "-0.028em"
  lede:
    fontFamily: "Host Grotesk Variable, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(1.125rem, 1rem + 0.45vw, 1.375rem)"
    fontWeight: 430
    lineHeight: 1.45
    letterSpacing: "-0.012em"
  body:
    fontFamily: "Host Grotesk Variable, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.55
  small:
    fontFamily: "Host Grotesk Variable, Helvetica Neue, Arial, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 500
    lineHeight: 1.4
  label:
    fontFamily: "Geist Mono Variable, ui-monospace, Menlo, monospace"
    fontSize: "0.8125rem"
    fontWeight: 430
    letterSpacing: "0.01em"
rounded:
  pill: "999px"
  card: "24px"
  float: "18px"
  group: "16px"
  inner: "14px"
  tile: "13px"
  logo: "10px"
spacing:
  margin: "clamp(20px, 4vw, 64px)"
  section: "clamp(112px, 16vh, 200px)"
  container: "1320px"
  header: "64px"
  tile: "44px"
components:
  button-solid:
    backgroundColor: "{colors.bone-ink}"
    textColor: "{colors.night-ground}"
    rounded: "{rounded.pill}"
    padding: "0 22px"
    height: "48px"
  button-glass:
    backgroundColor: "rgb(17 18 22 / 0.58)"
    textColor: "{colors.bone-ink}"
    rounded: "{rounded.pill}"
    padding: "0 22px"
    height: "48px"
  button-small:
    backgroundColor: "{colors.bone-ink}"
    textColor: "{colors.night-ground}"
    rounded: "{rounded.pill}"
    padding: "0 16px"
    height: "40px"
  chip:
    backgroundColor: "rgb(255 255 255 / 0.05)"
    textColor: "{colors.bone-ink}"
    rounded: "{rounded.pill}"
    padding: "0 12px"
    height: "30px"
  chip-pressed:
    backgroundColor: "{colors.bone-ink}"
    textColor: "{colors.night-ground}"
    rounded: "{rounded.pill}"
  card:
    backgroundColor: "rgb(17 18 22 / 0.58)"
    rounded: "{rounded.card}"
  diagram-tile:
    backgroundColor: "{colors.tile-night}"
    textColor: "{colors.bone-ink}"
    rounded: "{rounded.tile}"
    size: "44px"
  tab-selected:
    backgroundColor: "{colors.bone-ink}"
    textColor: "{colors.night-ground}"
    rounded: "{rounded.pill}"
    height: "42px"
---

# Design System: Teikinui Decian — Portfolio

## Overview

**Creative North Star: "La doc d'architecture vivante"**

Le site se lit comme la documentation d'une architecture cloud posée sur un fond qui respire. Un nuage de particules reste fixe derrière toute la page et change de forme à chaque chapitre (champ, porte, grille de serveurs, pile, horizon). Par-dessus, le contenu flotte sur des cartes en verre dépoli. Le parcours et le travail ne sont jamais seulement racontés : une frise 2022 → 2030 place chaque étape de Tahiti à Paris, puis chaque poste et chaque projet a son schéma d'architecture, avec ses outils en tuiles, ses groupes en pointillés et ses liens où circulent des paquets.

Le noir est l'identité ; le clair existe comme seconde lumière du même monde. Une seule couleur d'accent, un bleu signal, marque ce qui circule, ce qui est mis en avant et ce qui vient : l'alternance de janvier 2027. Le mouvement est mis en scène au défilement, à la manière d'une page produit (scènes épinglées, fenêtres qui arrivent, schémas qui se tracent de proche en proche), et tout reste lisible et complet sans script ou en mouvement réduit.

**Key Characteristics:**
- Noir par défaut, deux thèmes symétriques (nuit et papier) avec bascule.
- Un fond de particules unique, fixe, dont la formation et la lumière suivent le chapitre.
- Cartes en verre au-dessus du fond ; aucune carte dans une carte, sauf les tuiles d'un schéma.
- Schémas d'architecture : tuiles d'icône de 44px, liens fins aux coudes arrondis, groupes en pointillés.
- Un seul accent, le bleu signal ; le rouge ne sert qu'à l'accès refusé des simulations.
- Titres de section courts et centrés. Les dates sont en caractères à chasse fixe.

## Colors

Encre sur fond, plus un bleu qui signale ce qui bouge et ce qui vient.

### Primary
- **Bleu signal** (signal-blue ; signal-blue-paper en clair) : paquets et train qui circulent sur les liens, contour de la tuile clé d'un schéma, nœuds allumés d'une simulation, barre de l'alternance sur la frise, titre animé de la section projets.

### Neutral
- **Sol de nuit** (night-ground) : fond de page et du ciel en thème sombre ; **Nuit relevée** (night-raised) derrière les portraits.
- **Encre os** (bone-ink) : texte principal, particules, bouton plein, barre du master en cours.
- **Encre cendre** (ash-ink) : complément de titre, introductions des projets, texte courant secondaire, verbes des schémas.
- **Encre poussière** (dust-ink) : métadonnées, dates, noms des groupes de schéma ; réglée pour tenir AA sur le sol de nuit.
- **Tuile de nuit** (tile-night) : fond des tuiles d'icône dans les schémas.
- **Porcelaine** (porcelain) : relief des points du rythme et du train en clair.
- **Sol papier**, **papier relevé**, **encre carbone**, **graphite**, **crayon**, **tuile papier** : les mêmes rôles en thème clair.
- Filets et verre : encre à 10–12 % (filet), 20–24 % (filet appuyé), 36–40 % (liens de schéma) ; verre à 58 % sur le fond, 82 % pour les bulles et le menu.

### Tertiary
- **Rouge de refus** (refusal-red ; refusal-red-paper en clair) : uniquement la barrière « Accès refusé » de la simulation Zero Trust.

### Named Rules
**The One Signal Rule.** Le bleu signal est la seule couleur d'accent. Il marque ce qui circule, ce qui est mis en avant et ce qui vient, jamais un fond, jamais une famille d'outils.

**The Monochrome Logos Rule.** Les logos d'outils sont rendus dans l'encre du thème, jamais dans leurs couleurs de marque : le noir et l'os restent l'identité.

**The Two-Grounds Rule.** Chaque valeur existe dans les deux thèmes ; un ajout qui ne fonctionne que dans l'un des deux n'est pas terminé.

## Typography

**Display Font:** Host Grotesk Variable (avec Helvetica Neue, Arial)
**Body Font:** Host Grotesk Variable
**Label/Mono Font:** Geist Mono Variable (avec ui-monospace)

**Character:** Une grotesque affirmée en 600 pour les titres, calme en 400 pour le texte ; la mono n'apparaît que sur les dates et les durées.

### Hierarchy
- **Display** (600, jusqu'à 6rem, 0.95) : le nom dans le hero, l'appel du contact.
- **Headline** (600, jusqu'à 4.25rem, 1.02) : titres de section courts et centrés ; titre d'une fiche projet, qui est une phrase et pas une affiche.
- **Title** (560, jusqu'à 2.25rem, 1.08) : titres des étapes, des projets, des diplômes, des certifications.
- **Lede** (430, jusqu'à 1.375rem, 1.45) : introduction d’une fiche projet, limitée à 52ch.
- **Body** (400, 1.0625rem, 1.55) : texte courant, 52 à 62 caractères.
- **Small** (500, 0.8125rem) : puces, noms de groupe, bulles d'explication.
- **Label** (Geist Mono 430, 0.8125rem, 0.01em, chiffres tabulaires) : dates des étapes et des diplômes, années de la frise.

Dans les schémas, le texte garde sa taille réelle quelle que soit l'échelle du dessin : noms de nœud à 14px, sous-titres et verbes à 12,5px, noms de groupe à 12,5px. Dans la frise, les titres vont de 14 à 16px selon l'écran (13,5px en étroit).

### Named Rules
**The Section Title Rule.** Le titre annonce la section. Le contenu suit directement. Jamais d'étiquette ni de date posée au-dessus d'un titre.

**The Measured-Mono Rule.** La mono est réservée aux dates et aux durées ; elle ne sert jamais de costume « technique ».

## Layout

Conteneur de 1320px, marges fluides (spacing.margin), sections séparées par un grand souffle vertical (spacing.section). Les titres de section sont centrés et suivis directement du contenu. Le parcours alterne texte et schéma d'une étape à l'autre (5 colonnes de texte pour 7 de schéma, puis l'inverse) ; l'étape au Gouvernement de la Polynésie française prend la plus grande part. Les projets sont une scène épinglée : texte à gauche, fenêtres empilées à droite (au-dessus de 1000px).

Avec les animations, le hero reste épinglé sur 300svh et les projets s’épinglent à partir de 1000px. Sous 960px, tout passe en une colonne, le texte avant le schéma ; sous 1000px, les projets s'empilent et le menu se replie. Chaque schéma choisit sa disposition à sa propre largeur : large au-dessus de 520px, étroite en dessous, avec des tracés dédiés. La frise bascule plus tôt, sous 860px, parce que ses étiquettes sont longues ; sous 1000px d'écran, sa carte se resserre à 520px au plus.

## Elevation & Depth

La profondeur vient du fond vivant et du verre. Les cartes portent une ombre longue et douce, décalée vers le bas (`0 34px 80px -42px`), un filet clair d'un pixel et un reflet intérieur en haut ; le flou d'arrière-plan (22px) rend les particules lisibles derrière elles. Le nuage de particules baisse sa lumière dans les chapitres chargés de texte, et un halo du fond se glisse derrière les textes posés directement dessus.

### Named Rules
**The Glass-Has-A-Job Rule.** Le verre n'existe que là où le fond vivant passe derrière : cartes, en-tête, boutons secondaires, bulles. Jamais de verre sur verre.

## Shapes

Formes douces et constantes : pilules pour tout ce qui se clique (boutons, puces, onglets), 24px pour les cartes, 18px pour les cartes flottantes du hero, 16px pour les groupes de schéma, 13px pour les tuiles d'icône. Les liens des schémas ne suivent que l'horizontale et la verticale, avec des coudes arrondis de 16px ; la frise utilise des barres à bouts ronds de 12px d'épaisseur.

## Components

### Buttons
- **Shape:** pilule (999px), 48px de haut (40px dans l'en-tête).
- **Plein :** encre os sur sol de nuit (inversé en clair), pour l'action principale, télécharger le CV.
- **Verre :** fond de verre, filet clair, pour la seconde action.
- **Hover / Focus :** léger soulèvement (1px) et verre plus dense ; enfoncement à 0,98 au clic ; contour de focus de 2px décalé de 4px.

### Chips
- **Style :** pilule de 30px, filet de verre, fond à peine teinté, logo de l'outil en 14px quand il en a un.
- **State :** une puce d'outil pressée passe en encre pleine et allume ses nœuds dans le schéma.

### Cards / Containers
- **Corner Style:** 24px.
- **Background:** verre à 58 % avec flou de 22px.
- **Shadow Strategy:** ombre longue décalée (voir Elevation & Depth).
- **Border:** filet blanc à 10 % (encre à 9 % en clair).
- **Internal Padding:** de 14 à 44px selon la carte.

### Navigation
- En-tête en verre de 64px : nom et rôle à gauche, ancres au centre (la section courante soulignée), CV en pilule, bouton « Écrire un e-mail » plein et bascule de thème ronde à droite. Sous 1000px, un menu en panneau de verre.

### Schéma d'architecture (signature)
- Tuile de 44px (rayon 13px) avec une icône de 22px : logo d'outil monochrome ou pictogramme au trait de 1,6. La tuile clé porte un contour bleu et un anneau.
- Liens de 1,75px dans l'encre à 36 %, qui se tracent de proche en proche au défilement ; puis des paquets bleus circulent tant que le schéma est visible.
- Groupes en pointillés (hôte, réseau, fournisseur) nommés en petit dans un coin.
- Verbes en cendre sur les liens ; nœud à venir en tuile pointillée.

### Frise du parcours (signature)
- Une rangée par période, dans l'ordre du CV, de 2022 à 2030. En large, chaque étiquette (titre, puis lieu et dates) part du début de sa barre et les rangées descendent en escalier, de Tahiti à Paris : on ne peut pas attribuer une étiquette à la mauvaise barre.
- Une icône en tête de barre dit formation (toque) ou expérience (bâtiment) ; la légende est dans l'en-tête de la carte, à côté du titre « Mon parcours, de Tahiti à Paris ».
- Deux bandes, Polynésie française et Île-de-France, nommées en haut de part et d'autre de la ligne pointillée du départ.
- Barres de 10px à bouts ronds : passé à 52 % d'encre, master en cours en encre pleine, alternance en bleu signal prolongée en pointillés jusqu'à trois ans. Les rangées se tracent l'une après l'autre quand la carte monte.
- En étroit, les étiquettes s'alignent sur la marge gauche, chaque barre garde sa place dans le temps, et les deux lieux se lisent sous l'axe.

## Do's and Don'ts

### Do:
- **Do** tirer chaque nœud, chaque verbe et chaque date du CV ou de la description du projet.
- **Do** donner à chaque poste et à chaque projet son schéma, dans ses deux dispositions.
- **Do** garder le bleu signal pour ce qui circule, ce qui est mis en avant et ce qui vient.
- **Do** tester chaque ajout dans les deux thèmes, sous 400px et en mouvement réduit.

### Don't:
- **Don't** revenir au plan de métro : pas de lignes colorées par famille, pas de stations ni de « prochain arrêt ».
- **Don't** colorer les logos d'outils ni ajouter une seconde couleur d'accent.
- **Don't** poser une étiquette ou une date au-dessus d'un titre.
- **Don't** utiliser des glyphes Unicode comme icônes : icônes en SVG, au trait de 1,3 à 1,6.
- **Don't** mettre une carte dans une carte.
- **Don't** animer en boucle un indicateur d'état : « En cours » se dit avec un point fixe.
