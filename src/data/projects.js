export const projects = [
  {
    number: '01', title: 'Job board — projet d’équipe',
    type: 'Projet académique · Fullstack', technologies: ['React', 'JavaScript', 'FastAPI', 'Python'],
    description: 'Développé en équipe pour la recherche d’alternance : j’ai réalisé le frontend avec React. Notre équipe a remporté le prix de la meilleure présentation à EPITECH.',
    preview: 'jobboard',
    demo: null, github: 'https://github.com/Teikinui/projet-jobboard.git',
  },
  {
    number: '02', title: 'Sites et applications web sécurisés',
    type: 'Cloud & conteneurs', technologies: ['Docker', 'Cloudflare Zero Trust', 'Arcane'],
    description: 'Exposition de services Docker via Cloudflare, sécurisation des accès avec Zero Trust et supervision des conteneurs avec Arcane.',
    preview: 'cloud',
    demo: null, github: null,
  },
  {
    number: '03', title: 'NAS personnel & accès distant',
    type: 'Auto-hébergement', technologies: ['Docker', 'WireGuard'],
    description: 'Services auto-hébergés sur un NAS personnel et accès distant sécurisé via WireGuard exécuté dans un conteneur Docker.',
    preview: 'nas',
    demo: null, github: null,
  },
  {
    number: '04', title: 'TripTrap — jeu vidéo en Java',
    type: 'Développement de jeu · Desktop', technologies: ['Java', 'libGDX', 'Gradle'],
    description: 'Jeu de plateformes pour ordinateur développé en Java 21 avec libGDX. Le joueur traverse des niveaux thématiques, dont Tahiti, en évitant des pièges. Le projet comprend la gestion des collisions, des écrans de jeu et des tests automatisés.',
    preview: 'triptrap',
    demo: null, github: 'https://github.com/Teikinui/projet-jeu-java',
  },
  {
    number: '05', title: 'Candidatures — suivi d’alternance',
    type: 'Application personnelle · Auto-hébergement', technologies: ['React', 'Express', 'SQLite', 'Docker'],
    description: 'Application auto-hébergée pour organiser les candidatures en Kanban ou en tableau, suivre les relances et consulter les statistiques. Les données sont conservées dans SQLite, avec export CSV/JSON et déploiement Docker. La capture présente des candidatures fictives dans une instance locale isolée.',
    preview: 'candidatures',
    demo: null, github: 'https://github.com/Teikinui/suivi-alternance',
  },
  {
    number: '06', title: 'Serveur Debian automatisé avec Ansible',
    type: 'Projet de formation · Administration système', technologies: ['Ansible', 'Debian', 'Nginx', 'PHP', 'MariaDB'],
    description: 'Configuration d’une VM Debian avec des rôles Ansible pour le système, Nginx, PHP et MariaDB. Correction de la configuration FastCGI dans le rôle Nginx pour exécuter le PHP sans exposer son code source ; vérification par requêtes HTTP et nginx -t.',
    preview: 'ansible',
    demo: null, github: null,
  },
];
