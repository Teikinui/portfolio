# Portfolio de Teikinui DECIAN

« De Tahiti à Paris, des infrastructures locales au Cloud. » Un film 3D d'un seul plan, piloté par le défilement : des décors usinés, et une même matière de 3 060 pièces qui passe de l'un à l'autre.

## Lancer

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # découpage, caméra, géométries, contenu, confidentialité
npm run build      # vérifie les types, construit et prérend dist/
npm run preview    # sert dist/
```

Node 22.12 ou plus récent.

## Modifier le contenu

Tout est dans `src/content/portfolio.ts` : textes, dates, compétences, projets, liens, référencement. La 3D n'est pas touchée.

**Remplacer le CV.** Déposer le PDF dans `public/cv/` sous le nom `CV_Teikinui_DECIAN_Alternance_Cloud.pdf`, puis reconstruire.

Ces fichiers sont publics : vérifier qu'ils ne contiennent ni téléphone ni adresse.

**Ajouter une compétence.** Ajouter une ligne dans `domains`. `level` dit où elle a été pratiquée : `poste`, `projet` ou `formation`, et va toujours avec `xp`. Sans expérience documentée, omettre les deux : la fiche ne montre que l'usage. L'ordre compte, ce qui a servi en poste passe devant. La pièce 3D désignée se règle dans `src/film/anchors.ts`.

**Le résumé « En bref ».** Il n'a pas de texte propre : `src/ui/Brief.tsx` assemble l'expérience, les compétences par niveau et les projets depuis `portfolio.ts`. Lien direct à donner à un recruteur : `#bref`.

**Relier une contribution à sa scène.** Dans `journey`, ajouter `to` à une ligne (`to: 'security'`).

**Schéma d'une étude de cas.** Champ `flow` du projet, de gauche à droite. Rester générique : ni adresse, ni domaine, ni configuration réelle.

**Certifications.** Champ `logo` dans `certifications`, image dans `public/certs/` (SVG avec `width` et `height`, ou PNG sur fond blanc). Un vrai certificat peut remplacer un logo : masquer d'abord date de naissance, numéro et QR code.

**Changer le chiffre clé.** Dans `src/content/headline.json`, modifier `users` (le texte) et `usersCount` (le nombre de pièces), puis lancer `npm run data`. Le nombre en 3D est bâti avec exactement une pièce par utilisateur.

## Régler le film

| Quoi | Où |
| --- | --- |
| Durée de chaque texte et de chaque transition, en hauteurs d'écran | `CUT` dans `src/experience/chapters.ts` |
| Trajet de caméra, lumière, couleurs, ordre des transformations | `src/experience/director.ts` |
| Quand et où chaque décor s'assemble | `src/experience/stage.ts` |
| Forme des décors (île, serveurs, NAS, médaille...) | `src/experience/sets/` |
| Métaux, verres, gravures | `src/experience/kit/` |
| Formations de la matière | `src/experience/swarm/formations.ts` |
| Fibres lumineuses | `src/experience/fibers/layouts.ts` |
| Niveaux de qualité | `src/experience/quality.ts` |

Changer une durée dans `CUT` décale tout le reste : caméra, lumière, décors et menu suivent.

Règles vérifiées par les tests : une transformation finit avant que la suivante commence, deux textes ne se recouvrent jamais, aucun passage sans texte ne dépasse un écran, la caméra ne saute pas, et le film rejoué à l'envers repasse par les mêmes états.

Chaque domaine, projet et étape a son adresse : `#cloud`, `#systems`, `#security`, `#automation`, `#ai`, `#homelab`, `#ansible`, `#jobboard`, `#memoire`, `#gouv`, `#paris`... `#bref` ouvre le résumé. Elles marchent aussi dans la version texte.

Autres paramètres : `?p=39.7` ouvre le film à 39,7 %, `?q=high|mid|low` force la qualité, `?mode=texte` ou `?mode=film` force la lecture.

Après un changement visuel : `npm run build`, puis `npm run stills` (images de la version texte et `public/og.jpg`, Chrome requis), puis `npm run build` pour les publier.

`vite.config.ts` corrige au passage deux avertissements de console venus de React Three Fiber et de N8AO. À retirer quand ces librairies les auront corrigés.

## Mettre en ligne

Chaque push sur `main` lance les tests et la compilation, puis publie `dist/` sur [GitHub Pages](https://teikinui.github.io/portfolio/). Le [workflow Pages](.github/workflows/pages.yml) récupère automatiquement l’adresse du site. Pour republier la même version, relancer le workflow sur `main` dans GitHub Actions.

`dist/` est un site statique, utilisable à la racine ou dans un sous-dossier. Donner l'adresse finale au moment de construire, pour l'adresse canonique et l'image de partage :

```bash
SITE_URL=https://exemple.fr npm run build              # bash
$env:SITE_URL='https://exemple.fr'; npm run build      # PowerShell
```

## Sans 3D

Le contenu est écrit dans `dist/index.html`. La page devient un document illustré, sans télécharger la 3D, si le mouvement réduit est demandé ou si WebGL 2 manque. Si le rendu est purement logiciel, la page bascule après la détection. Le menu permet aussi de changer de version.

## Crédits

- Relief de Tahiti : Terrain Tiles (Mapzen, Registry of Open Data on AWS), d'après SRTM, GMTED2010 et ETOPO1.
- Plan de Paris (`source-assets/paris-osm.json`) : © les contributeurs d'OpenStreetMap, licence ODbL.
- Polices : Geist et IBM Plex Mono, licence SIL Open Font License.
- Les logos AWS, SecNumacadémie, SENS CYBER et PIX appartiennent à leurs organismes.
- Le logo EPITECH appartient à EPITECH. Il est reconstruit en 3D à partir de `source-assets/epitech_logo.png`.
