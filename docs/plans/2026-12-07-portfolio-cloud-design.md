# Portfolio Cloud design

Date: 2026-12-07. Status: approved by the user on 2026-12-07.

## Intent
Créer un portfolio indépendant, en français, destiné principalement aux recruteurs et entreprises recherchant un profil cloud, DevOps, systèmes, réseaux ou sécurité. Le site doit présenter Teikinui Decian comme apprenti architecte cloud et faciliter le contact.

## Goals, non-goals, anti-goals

### Goals
- Positionner clairement le profil dès le premier écran.
- Présenter 5 à 6 projets avec une lecture courte et technique.
- Montrer les liens entre cloud, systèmes, réseaux, sécurité et automatisation.
- Donner accès à un contact direct et aux profils professionnels.
- Produire une expérience immersive mais lisible sur mobile.

### Non-goals
- Ne pas reprendre la structure, le contenu éditorial ou l’identité de l’ancien portfolio.
- Ne pas inventer d’expérience, de métrique ou de résultat.
- Ne pas créer de backend de contact dans la première version.

### Anti-goals
- Une interface de terminal gadget difficile à comprendre.
- Une page sombre surchargée d’effets ou de jargon.
- Des cartes de projets sans preuve, contexte ou technologies.

## Constraints
- Langue : français uniquement.
- Cible : recruteurs et entreprises.
- Format : page unique immersive.
- Direction : Cloud Command Center sombre et technique.
- CTA principal : « Me contacter ».
- Hero avec photo personnelle dans un panneau de profil technique.
- Sources factuelles : CV fournis par l’utilisateur, consultés le 2026-12-07.
- Projets proposés : infrastructure personnelle sécurisée ; automatisation Ansible d’un serveur Debian ; Job Board React/back-end ; projets Docker et Cloudflare Zero Trust ; NAS personnel et WireGuard ; Obsidian avec mémoire persistante assistée par IA.

## Approach
Une page unique structurée comme un centre de supervision cloud : identité et statut dans le hero, domaines techniques sous forme de ressources, expérience, projets, formation/certifications puis contact final. La direction s’inspire des principes de Taste Skill sans copier son code ou ses assets.

## Design

### Structure
1. Hero : titre « Apprenti architecte cloud, orienté systèmes, réseau et sécurité. », photo, statut de disponibilité, localisation et CTA « Me contacter ».
2. Domaines techniques : cloud/accès, conteneurs/virtualisation, systèmes/réseaux, sécurité, automatisation.
3. Expériences : Gouvernement de la Polynésie française, Chang Sang Consulting, Électricité de Tahiti.
4. Projets : six cartes courtes avec objectif, rôle, technologies et lien lorsque disponible.
5. Formation et certifications : EPITECH, BTS SIO SISR, AWS Educate, Google Cloud, ANSSI, SENS CYBER, PIX.
6. Contact final : e-mail, LinkedIn, GitHub et disponibilité.

### Visual system initial
- Fond : bleu-noir profond.
- Surfaces : bleu ardoise et noir légèrement contrasté.
- Accent principal : cyan électrique réservé aux actions et états actifs.
- Accent secondaire : vert de statut pour disponibilité et systèmes opérationnels.
- Texte : blanc cassé ; texte secondaire gris bleuté.
- Typographie : une grotesque lisible pour le contenu et une monospace limitée aux métadonnées techniques.
- Formes : grille régulière, bordures fines, rayons modérés et ombres discrètes.
- Motion : apparition du hero et micro-interactions calmes ; respect de `prefers-reduced-motion`.

### États et responsive
- Les liens et CTA auront des états default, hover, focus-visible, active et disabled si nécessaire.
- Le graphe ou décor réseau aura une alternative statique sur mobile et en réduction de mouvement.
- La navigation sera accessible au clavier et adaptée aux écrans étroits.
- Les informations importantes ne dépendront jamais uniquement de la couleur.

### Contact
Le CTA ouvre un contact direct (e-mail ou LinkedIn selon l’implémentation retenue). Aucun envoi automatique ne sera déclaré sans backend réel.

## Specification

### Inputs
| Input | Type | Required | Constraints | Default |
|---|---|---:|---|---|
| Photo personnelle | image | Oui | fournie par l’utilisateur, recadrage non destructif | panneau hero |
| Données de profil | contenu statique | Oui | issues des CV validés | français |
| Liens professionnels | URL | Oui | GitHub, LinkedIn, contact | CTA contact |
| Projets | contenu statique | Oui | 5 à 6 réalisations vérifiables | cartes courtes |

### Outputs
| Case | Result | Shape |
|---|---|---|
| Chargement normal | page complète | page unique responsive |
| Mobile | contenu lisible | sections empilées, décor réduit |
| Réduction de mouvement | expérience stable | animations désactivées ou réduites |
| Contact | action explicite | ouverture e-mail ou profil professionnel |

### Edge cases
| Case | Expected behaviour |
|---|---|
| Image absente | afficher un emplacement neutre sans casser la mise en page |
| Texte long | retour à la ligne sans débordement horizontal |
| Petit écran | supprimer ou simplifier les décorations non essentielles |
| Clavier uniquement | ordre de focus logique et focus visible |
| Lien indisponible | ne pas afficher de faux état de succès |

### Acceptance criteria
- [ ] Le premier écran identifie Teikinui, son orientation architecte cloud et l’action de contact.
- [ ] Les 5 à 6 projets sont accessibles depuis la page unique et présentent des informations factuelles.
- [ ] Les expériences, la formation et les certifications issues des CV sont visibles.
- [ ] Le rendu reste utilisable sur mobile sans défilement horizontal.
- [ ] Les interactions principales sont accessibles au clavier et disposent d’un focus visible.
- [ ] `prefers-reduced-motion` est respecté.
- [ ] Le build, le lint et les contrôles visuels passent avant publication.

### Out of scope
- Backend de formulaire.
- Tableau de bord administrable.
- Traduction anglaise.
- Reprise de l’ancien portfolio.
- Déploiement avant validation du rendu.

## Decisions
- Direction Cloud Command Center : décision de l’utilisateur.
- Page unique : décision de l’utilisateur.
- Photo dans le hero : décision de l’utilisateur.
- CTA principal « Me contacter » : décision de l’utilisateur.
- Les tokens exacts, la stack et les effets précis seront arrêtés pendant le bootstrap et la recherche d’implémentation.

## Sources
- Taste Skill, README consulté le 2026-12-07 : https://github.com/Leonxlnx/taste-skill — principes de système visuel, hiérarchie par écran, interfaces techniques et validation responsive.
- Vercel Portfolio Templates, consulté le 2026-12-07 : https://vercel.com/templates/portfolio — référence de patterns de portfolios web.
- AWS Architecture, consulté le 2026-12-07 : https://aws.amazon.com/architecture/ — référence de représentation d’architectures et de systèmes cloud.
- CV fournis par l’utilisateur : `C:/Users/teiki/Desktop/CV/` — source des faits professionnels et techniques.
