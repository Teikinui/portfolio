# architecture-map — guide de recherche
Vue d'ensemble : `Architecture.md` (coffre, Projets/Portfolio). Ici : où chercher. Build : Astro, base `/portfolio`.

## Pages / layout
- `src/pages/index.astro` : page unique ; sections `#parcours #formation #projets #competences #contact`. `#competences` : cinq `SkillFlight`, dans l’ordre de `stack`.
- `src/pages/projets/[id].astro` : détail projet (`getStaticPaths` sur `projects`, objet `details` par id : infra/ansible/obsidian/jobboard).
- `src/layouts/Base.astro` : html, head, thème (`data-theme`, `data-theme-toggle`), script `main.js`.

## Données (`src/data`)
- `content.js` : exports `person, journey, story, projects, stack, certifications, formation`.
- `tahiti.js` : `coast, places, links, bounds, signedDistance, svgOutline`.
- `tool-facts.js` : `toolFacts` (dérivé de journey/projects/stack).

## Composants (`src/components`)
- `ParcoursScene` (scène iso par étape de `journey` : même personnage qui évolue, route continue, ligne « Appris : » animée, sans numéro, `data-scene="parcours-N"`, styles `.journey-*` dans parcours.css ; media `max-height:800px` compacte les étapes). `Hero`, `Interlude` (texte `story.*`), `Frise` (`data-frise`, `data-frise-when`), `Formation` (`data-scene="formation"`).
- `scene/` : `Scene, Step, Link, Cube, iso.js` (briques iso) ; `Infra, Ansible, Obsidian, Jobboard` = schémas de projets (`.scene`, `data-scene`).
- `skills/SkillFlight.astro` : panneau de survol (copie, scène, commandes, avion vu de dos, navigation) ; `Graph.astro`, `Cloud/Conteneurs/Automatisation/Reseaux/Systemes.astro` : SVG isométriques, objets et flux. `Worlds.astro` est historique et non importé.

## Scripts (`src/scripts`) — tous `init*` appelés par `main.js` (Lenis)
- `main.js` : Lenis + `initLife, initRail, initTahiti, initProjectHover, initScenes, initFormation, initSkills, initParcours`.
- `rail.js` : piste horizontale, avion, vol ; ÉMET `rail:move`, ÉCOUTE `flight:measure` ; attrs `data-rail data-track data-flight data-flight-origin data-flight-end data-step`.
- `flight-plan.js` : pur, `flightAnchor, planeOrientation, planFlight`.
- `tahiti.js` : horloges + monte la 3D ; ÉMET `flight:measure` ; attrs `data-tahiti data-tahiti-canvas data-tahiti-island data-tahiti-fallback data-clock`.
- `tahiti-diorama.js` : diorama voxel three ; `DIMS, gridToMap, buildDiorama, mountTahiti`.
- `life.js` : entrée, titres, barre de progression, boutons magnétiques ; ÉCOUTE `rail:move` ; `data-story data-scrambling data-header`.
- `parcours.js` : frise/étapes (`.is-live`). `formation.js`, `scenes.js` : animation seulement si visible.
- `project-hover.js` : survol projets ; `data-project data-project-active data-project-playing`.
- `skills.js` : Compétences : écoute `rail:move`, mesure le panneau dans la fenêtre et anime zoom/bank sans rAF supplémentaire ; `IntersectionObserver` active les scènes visibles ; événements `pointerenter`, `focus`, `click` sur outils, objets et boutons ; liens de navigation vers `#skill-*`, ↑/↓ au clavier.

## Styles (`src/styles`)
`global, hero, interlude, parcours, formation, project-hover, rail, flight, scene, project-detail, contact` ; `skills.css` : scène en perspective, couloir, porte et avion, grille PC et empilement mobile, état réduit. Chaque module JS importe son CSS (parcours, rail, flight, project-hover).

## Tests (`npm test` = `astro build` puis `node --test tests/**/*.test.mjs`)
- `design.test.mjs` : acceptation sur `dist/index.html` (structure, schémas, histoire) ; teste cinq `skill-flight` autonomes, SVG accessibles, commandes et moins de 400 éléments/scène.
- `diorama.test.mjs` : `buildDiorama` suit la côte, nœuds sur les lieux.
- `flight-plan.test.mjs` : `flight-plan.js`. `tahiti-data.test.mjs` : `data/tahiti.js` (côte fermée, lieux à terre).

## Où modifier quoi
- Ajouter un projet : entrée dans `projects` (`content.js`) + schéma `scene/<X>.astro` + importer/brancher dans `index.astro` et `[id].astro` (`details`).
- Étape de parcours : `journey` (`content.js`) ; texte d'interlude : `story`.
- Outil : groupe `stack` (`content.js`) ; fait associé : `tool-facts.js`.
- Monde de compétences : `components/skills/*` + `skills.js/css` ; faits dérivés sans expérience inventée dans `data/tool-facts.js`.
- Lieu/côte Tahiti : `data/tahiti.js` (test tahiti-data) ; rendu : `tahiti-diorama.js`.
- Trajet de l'avion : `flight-plan.js` puis `rail.js`.

## Zones en cours d'édition
`skills.js`, `skills.css`, `components/skills/*`, bloc `#competences` de `index.astro`.
