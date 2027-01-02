# Design

Ce fichier décrit ce qui est construit (V3). Il sert de référence pour toute évolution.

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
- **L'objet prouve.** Chaque compétence désigne une pièce précise du décor, et les contributions du parcours renvoient à la scène qui les montre.
- **L'expérience passe devant.** L'accueil dit en premier le métier exercé, puis l'école et la recherche. Le carré bleu à côté d'une compétence veut dire « utilisé en poste ».
- **Deux vitesses.** Le film pour découvrir, « En bref » pour décider en trente secondes, depuis l'en-tête de chaque écran.
- **En français.** Titres et menu compris. Les noms de produits et la devise restent dans leur langue.

## Couleurs

| Rôle | Nuit | Jour |
| --- | --- | --- |
| Fond | `#050608` | `#F3F5F7` |
| Encre | `#F3F5F7` | `#0A0C10` |
| Encre secondaire | `#B3BAC3` | `#434B56` |
| Accent de texte | `#A8D8FF` | `#0052CC` |
| Signal | `#0066FF` | `#0066FF` |

## Matières

Métal brossé, sablé, tourné ou perforé, circuit imprimé gravé, verre fumé presque noir. Plaques des certifications en émail clair : seul endroit où des logos gardent leurs couleurs. Les arêtes sont biseautées et la rugosité varie toujours un peu. Éclairage de studio (bandes et boîtes à lumière) plus une source principale, une à contre-jour et une ponctuelle par scène. Le halo ne touche que ce qui émet.

## Typographie

- **Geist Variable** : titres (620 à 680, interlettrage de -0,035 à -0,06 em) et texte.
- **IBM Plex Mono 400** : dates et technologies, rien d'autre.
- Le corps du nom vaut 12,8 % de la largeur d'écran (15,4 % en V1).
- Aucun surtitre au-dessus d'un titre, sauf la date d'une étape du parcours.

## Composition

- Ordinateur : texte à gauche ou en bas, sujet à droite. Un trait fin relie la compétence choisie à sa pièce.
- Portrait : sujet en haut, texte en bas, trajet de caméra dérivé du même découpage (`tall` dans `director.ts`).
- Accueil : une action pleine (projets), une discrète (CV), deux liens (parcours, contact).
- Un voile à la couleur de la scène passe derrière chaque texte, plus dense là où le décor passe dessous. Pas de cartes, pas de verre dépoli.
- Angles vifs, rayon de 2 px pour les boutons.

## Mouvement

- Lignes révélées derrière un cache, calées sur le défilement et non sur une durée.
- Navigation : trajet réel jusqu'à deux écrans environ, au-delà un fondu enchaîné vers la scène d'arrivée, caméra en mouvement. Environ 1,3 s dans tous les cas.
- Étude de cas et « En bref » : même panneau latéral, le film garde sa place et s'arrête.
- Schémas d'architecture : une ligne, des nœuds carrés, jamais de boîtes. Verticaux sur téléphone. Dans le film, la ligne se trace de nœud en nœud, puis une demande la parcourt en boucle.
- À l'arrêt, un seul temps fort : sur l'accueil, toutes les 8 s, une onde de lumière part de Papeete et parcourt l'île.
- Panneaux et menu : ils entrent en 0,55 s au plus et ressortent plus vite. Le texte est lisible avant la fin du mouvement.
- Un mouvement montre un trajet ou un ordre de lecture, sinon il n'a pas sa place. Les animations hors défilement sont dans `src/styles/motion.css`.
- Téléphone : un filet en haut de l'écran indique la progression.
- Mouvement réduit demandé : la page devient le document illustré. Si le film est choisi quand même, la respiration de la caméra, l'onde, l'ouverture et les animations d'interface s'arrêtent ; restent le défilement, les fondus du menu et de la navigation, et la lumière qui court dans les lignes.

## À ne pas faire

Barres de compétence, pourcentages, certifications non obtenues, schéma d'infrastructure réelle, nuage dessiné, code vert qui défile, cartes empilées.
