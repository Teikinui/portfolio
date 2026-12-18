---
version: 1
slug: "src-pages-index-astro"
primary_target: "src/pages/index.astro"
related_targets: ["src/pages/projets/[id].astro"]
---

## Scope

Page d'accueil (src/pages/index.astro) et pages projet (src/pages/projets/[id].astro) du portfolio de Teikinui Decian. Mode : Experience. Public : recruteurs et responsables techniques d'Île-de-France qui cherchent un alternant cloud. Action : écrire un e-mail ou télécharger le CV.

Demande du 2026-12-17 : refonte complète inspirée de flowos.veloticstudios.com (cartes, page vivante, défilement mis en scène) en gardant l'identité noire ; schémas qui expliquent le parcours et l'expérience ; parcours en alternance texte / schéma (texte à gauche puis à droite) ; schémas 3D isométriques redessinés en 2D ; noir par défaut, bascule claire gardée. Le plan de lignes façon métro a été montré puis refusé par l'utilisateur ; il a choisi les schémas d'architecture.

## Direction contract

THESIS: Le parcours et le travail se lisent comme une documentation d'architecture cloud : une frise 2022 → 2030 de Tahiti à Paris, puis, pour chaque poste et chaque projet, le schéma de ce qui a été mis en place, sur une page vivante façon FlowOS (fond de particules fixe qui change de formation par chapitre, cartes en verre, défilement mis en scène). Refuse la frise verticale à pastilles, la grille de cartes égales, le hero coupé en deux et le plan de métro.

OWN-WORLD: Noir #0b0c0e, encre os #ecebe6, cendre #a3a29c ; une seule couleur d'accent, bleu #7db8ff, réservée à ce qui circule, à ce qui est mis en avant et à ce qui vient (l'alternance) ; rouge seulement pour l'accès refusé. Cartes en verre dépoli (flou, filet clair 1px, rayon 24px, ombre douce décalée), boutons pilule. Host Grotesk 600 pour les titres de section ; Geist Mono pour les dates. Schémas : tuiles de 44px aux logos d'outils monochromes ou pictogrammes au trait de 1,6, liens fins de 1,75px aux coudes arrondis, groupes en pointillés (un hôte, un réseau, un fournisseur), verbes en cendre, paquets bleus qui circulent.

STORY: En un écran, le recruteur lit le nom, « apprenti architecte cloud », janvier 2027, et trouve CV et e-mail. En défilant, la frise du parcours monte et se trace, puis chaque étape alterne texte et schéma d'architecture ; les projets arrivent comme des fenêtres ; les compétences se testent famille par famille ; la page finit par le rythme de l'alternance et une carte de contact.

FIRST VIEWPORT: Champ de particules ondulant plein écran. Au centre, « Teikinui Decian » (Host Grotesk 600, 6rem au plus), « Apprenti architecte cloud. » dessous, une ligne de disponibilité, puis « Télécharger le CV » (pilule pleine) et « Écrire un e-mail » (pilule verre). Quatre cartes en verre flottent à des profondeurs différentes autour du nom, chacune une preuve marquée du logo de son outil. En-tête en verre : nom, ancres, e-mail, thème. Au défilement, les cartes s'envolent et la frise 2022 → 2030 monte jusqu'à remplir l'écran.

FORM: Schémas d'architecture sur la mécanique FlowOS, choix de l'utilisateur après refus du plan de lignes (challenger 5 du tirage) ; direction assignée (carte du ciel) écartée. seed:8f7e7319a9a52b4f

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Raises (challengers écartés)

- Bord de nuage irisé : la couleur reste sur ce qui circule et ce qui est mis en avant ; les blocs de texte restent achromatiques.
- Courtepointe de mémoire : chaque preuve garde sa source visible (poste, dates, projet), rien n'est affirmé sans elle ; chaque schéma a sa version texte sur la page projet.
- Algorave : l'étape suivante est annoncée (l'alternance, en bleu, au bout de la frise).
- Chambre noire : le défilement suit les étapes dans un ordre fixe, de Tahiti à Paris.
- Affiche de sound system : hiérarchie par poids réel ; le poste au Gouvernement de la Polynésie française a le plus grand titre et le plus grand schéma.

## Signature interaction et mouvement

- La frise du parcours monte depuis le bas du hero et ses barres se tracent dans l'ordre chronologique.
- Chaque schéma se trace au défilement, de proche en proche (un lien part quand le tracé atteint son nœud), puis des paquets bleus circulent tant qu'il est visible.
- Projets : fenêtres en verre qui arrivent une à une dans une scène épinglée, la phrase du titre change avec le projet.
- Compétences : un onglet par famille, simulations (accès autorisé ou refusé, chaîne, paquet, déploiement, conteneur arrêté), puces d'outils qui allument leurs nœuds.
- Mouvement réduit ou sans script : tout est tracé et lisible, rien n'est épinglé.

## Unresolved

- Aucune capture de projet n'existe : les schémas tiennent lieu de preuve visuelle.
