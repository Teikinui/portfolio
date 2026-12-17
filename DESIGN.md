---
name: Teikinui Decian — Portfolio
description: Le parcours d’un apprenti architecte cloud, de Tahiti à Paris.
colors:
  ink: "#091d40"
  accent: "#125af5"
  paper: "#f8fbff"
  surface: "#eaf3ff"
  night: "#071630"
  night-ink: "#f4f8ff"
  night-accent: "#77acff"
typography:
  display:
    fontFamily: "Hanken Grotesk Variable, Helvetica Neue, Arial, sans-serif"
    fontWeight: 800
    lineHeight: 0.86
  body:
    fontFamily: "Hanken Grotesk Variable, Helvetica Neue, Arial, sans-serif"
    fontWeight: 450
    lineHeight: 1.55
---

# De Tahiti à Paris

L’accueil fait apparaître le nom, le métier et la date de disponibilité en même temps que le trajet sur le globe. Deux actions donnent accès au parcours et au PDF. Le bouton de contact reste dans l’en-tête.

## Lecture

Le bleu signale le nom de famille, les liens actifs et les repères chronologiques. Les lieux du globe se distinguent en corail. Le fond passe du ciel aux surfaces claires du parcours, puis alterne entre deux tons de bleu pâle. Les couleurs de nuit suivent la préférence du système ou le choix mémorisé par le visiteur.

## Interactions

- Le trajet se dessine à l’arrivée. Le globe tourne au glisser ou au clavier, sur demande. L’image initiale et les liens de destination fonctionnent sans script.
- Le parcours s’ouvre sur le master par défaut. Tahiti inverse la chronologie pour démarrer au BTS. Les filtres séparent études et expériences.
- Un seul projet peut être développé à la fois. La fiche documente son architecture et renvoie à son aperçu.
- Les compétences se parcourent par onglets ou avec une liste native sur les petits écrans. Les schémas disposent d’une version SVG pour les appareils sans WebGL et la préférence de mouvement réduit.

## Mise en page

Les contenus partagent une marge fluide et une largeur maximale de 1 700 px. À 900 px et moins, le texte précède le globe et chaque schéma suit la description du projet. Les animations se limitent à l’entrée, au portrait, aux interactions et aux flux des schémas.
