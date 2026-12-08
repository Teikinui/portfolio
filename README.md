# Portfolio — Teikinui Decian

Portfolio d'apprenti architecte cloud : https://teikinui.github.io/portfolio/

Site statique Astro : un film de particules WebGL (three.js) piloté par le défilement, puis une page éditoriale.

## Développement

```sh
npm install
npm run dev      # http://localhost:4321/portfolio/
npm run build    # sortie dans dist/
```

`?scene=0` à `?scene=3` dans l'URL ouvre directement une scène du film.

## Déploiement

Chaque push sur `main` construit le site et le publie sur la branche `gh-pages` (`.github/workflows/deploy.yml`).

## Design

Le système visuel est décrit dans `DESIGN.md` ; le contrat de direction dans `.impeccable/surfaces/`.
