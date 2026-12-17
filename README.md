# Portfolio — Teikinui Decian

Portfolio d'apprenti architecte cloud : https://teikinui.github.io/portfolio/

Site statique Astro avec globe interactif, parcours filtrable et schémas techniques en SVG et Three.js.

## Développement

```sh
npm install
npm run dev -- --background   # http://localhost:4321/portfolio/
npm test
npm run build    # sortie dans dist/
```

Les ancres `#tahiti` et `#formation` ouvrent la chronologie depuis le BTS ou le master. Le CV et les logos sont servis depuis `public/`.

## Déploiement

Chaque push sur `main` construit le site et le publie sur la branche `gh-pages` (`.github/workflows/deploy.yml`).

## Design

Le système visuel est décrit dans `DESIGN.md`. Le ciel est une illustration générée. Le fond de carte et sa projection fixe sont issus des données Natural Earth à l’échelle 1:50 millions via [world-atlas](https://github.com/topojson/world-atlas) ([licence](./public/world-atlas-LICENSE.txt)).
