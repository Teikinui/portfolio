# Portfolio — Teikinui Decian

Portfolio d'apprenti architecte cloud : https://teikinui.github.io/portfolio/

Site statique Astro : une île de Tahiti en voxels (three.js) à l'accueil, puis un rail horizontal piloté par le défilement : un avion relie le parcours, les projets, les compétences et le contact.

## Développement

```sh
npm install
npm run dev      # http://localhost:4321/portfolio/
npm run build    # sortie dans dist/
```

Les ancres `#parcours`, `#projets`, `#competences` et `#contact` ouvrent directement une section.

## Déploiement

Chaque push sur `main` construit le site et le publie sur la branche `gh-pages` (`.github/workflows/deploy.yml`).

## Design

Le système visuel est décrit dans `DESIGN.md` ; le contrat de direction dans `.impeccable/surfaces/`.
