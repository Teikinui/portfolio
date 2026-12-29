# Design

Ce fichier décrit ce qui est construit (V2). Il sert de référence pour toute évolution.

## Idée

« De Tahiti à Paris, des infrastructures locales au Cloud. » On part de Tahiti, la nuit : les lumières de la côte, puis des lignes qui s'élèvent de Papeete et mènent à l'école, nuage, centre de données, porte Zero Trust, 3 000 personnes, ligne d'automatisation, agent IA, Home Lab, projets, relief de Tahiti qui devient circuit, Paris. Deux matières se répondent :

- **les décors**, objets usinés qui s'assemblent pièce par pièce à l'arrivée de la caméra ;
- **la matière**, 3 060 pièces qui ne disparaissent jamais et relient un décor au suivant. À la fin, elle ne s'aligne en **TD** que depuis le point de vue final.

## Principes

- **Le texte d'abord.** La caméra ralentit quand un texte est posé, jamais l'inverse.
- **Aucune coupe.** Vitesse continue, aucun fondu au noir, tout est réversible.
- **Aucun vide.** Pas plus d'un écran de défilement sans texte.
- **La couleur suit le lieu.** Nuit bleutée, bleu EPITECH pour l'école, plein jour pour le chiffre clé et Job Board. L'encre s'inverse avec la scène.
- **Le bleu signale.** #0066FF marque ce qui est actif.
- **L'objet prouve.** Chaque compétence désigne une pièce précise du décor.

## Couleurs

| Rôle | Nuit | Jour |
| --- | --- | --- |
| Fond | `#050608` | `#F3F5F7` |
| Encre | `#F3F5F7` | `#0A0C10` |
| Encre secondaire | `#B3BAC3` | `#434B56` |
| Accent de texte | `#A8D8FF` | `#0052CC` |
| Signal | `#0066FF` | `#0066FF` |

## Matières

Métal brossé, sablé, tourné ou perforé, circuit imprimé gravé, verre fumé presque noir. Les arêtes sont biseautées et la rugosité varie toujours un peu. Éclairage de studio (bandes et boîtes à lumière) plus une source principale, une à contre-jour et une ponctuelle par scène. Le halo ne touche que ce qui émet.

## Typographie

- **Geist Variable** : titres (620 à 680, interlettrage de -0,035 à -0,06 em) et texte.
- **IBM Plex Mono 400** : dates et technologies, rien d'autre.
- Le corps du nom vaut 12,8 % de la largeur d'écran (15,4 % en V1).
- Aucun surtitre au-dessus d'un titre.

## Composition

- Ordinateur : texte à gauche ou en bas, sujet à droite. Un trait fin relie la compétence choisie à sa pièce.
- Portrait : sujet en haut, texte en bas, trajet de caméra dérivé du même découpage (`tall` dans `director.ts`).
- Un voile à la couleur de la scène passe derrière chaque texte. Pas de cartes, pas de verre dépoli.
- Angles vifs, rayon de 2 px pour les boutons.

## Mouvement

- Lignes révélées derrière un cache, calées sur le défilement et non sur une durée.
- Navigation : trajet réel jusqu'à deux écrans environ, au-delà un fondu enchaîné vers la scène d'arrivée, caméra en mouvement. Environ 1,3 s dans tous les cas.
- Étude de cas : panneau latéral, le film garde sa place.
- Mouvement réduit demandé : la page devient le document illustré.

## À ne pas faire

Barres de compétence, pourcentages, certifications non obtenues, schéma d'infrastructure réelle, nuage dessiné, code vert qui défile, cartes empilées.
