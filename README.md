# Portfolio — Teikinui Decian

Portfolio d'apprenti architecte cloud : https://teikinui.github.io/portfolio/

Site statique Astro. Le fond de particules WebGL (three.js) reste fixe derrière la page et change de forme à chaque chapitre. Le parcours, les postes, les projets et les compétences sont expliqués par des schémas d'architecture en SVG, tracés au défilement.

## Développement

```sh
npm install
npm run dev      # http://localhost:4321/portfolio/
npm test         # construit le site puis lance les tests node:test
```

Node 22.23.4 ou plus récent (`engines` dans `package.json`).

## Contenu

Tout le texte vient du CV et se trouve dans `src/data/` : `content.js` pour le contenu, `maps.js` pour les schémas des étapes et des projets, `skills.js` pour les compétences. La carte des fichiers est dans `architecture-map.md`.

## Déploiement

Chaque push sur `main` construit le site et le publie sur la branche `gh-pages` (`.github/workflows/deploy.yml`).

## Design

Le système visuel est décrit dans `DESIGN.md` ; le contrat de direction dans `.impeccable/surfaces/`.
