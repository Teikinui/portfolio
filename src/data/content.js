// Espaces : \u00a0 avant « : », \u202f avant « ? » et dans les milliers.

export const person = {
  name: 'Teikinui Decian',
  role: 'apprenti architecte cloud',
  email: 'teikinui.decian@gmail.com',
  linkedin: 'https://www.linkedin.com/in/teikinui-decian',
  githubRepo: 'https://github.com/Teikinui/portfolio',
  github: 'https://github.com/Teikinui',
  cv: 'cv/CV_Teikinui_DECIAN_Architecte_Cloud.pdf',
};

export const experience = [
  {
    role: 'Technicien en sécurité opérationnelle',
    org: 'Gouvernement de la Polynésie française',
    dates: 'Nov. 2024\u00a0– août 2026',
    lead: 'Plus de 3\u202f000 utilisateurs sont passés à Cloudflare Zero Trust. J’ai participé à la migration des applications locales et géré les accès.',
    points: [
      'Scripts PowerShell pour installer les applications du parc via Microsoft Intune.',
      'Analyse des alertes de l’EDR HarfangLab et des journaux du SOC pour le suivi des incidents.',
      'Sécurisation des accès distants et traitement des tickets de sécurité dans GLPI.',
      'Campagnes de simulation de phishing pour sensibiliser les agents.',
    ],
  },
  {
    role: 'Technicien support N1/N2',
    org: 'Chang Sang Consulting',
    dates: 'Janv.\u00a0– févr. 2024',
    lead: 'Traitement des incidents dans GLPI, installations sur site et préparation d’un serveur VMware avec un NAS Synology et un commutateur Cisco.',
  },
  {
    role: 'Technicien administrateur réseau',
    org: 'Électricité de Tahiti',
    dates: 'Mai\u00a0– juin 2023',
    lead: 'J’ai installé Rundeck sur un serveur Red Hat et adapté les scripts d’administration pour automatiser leur exécution.',
  },
];

export const education = [
  { title: 'Master of Science Cloud', place: 'EPITECH Paris', dates: '2026\u00a0– 2029', current: true, note: 'En alternance à partir de janvier 2027.' },
  { title: 'BTS SIO, option SISR', place: 'La Mennais, Tahiti', dates: '2022\u00a0– 2024', note: 'Solutions d’infrastructure, systèmes et réseaux.' },
];

// Le parcours, de Tahiti à Paris : une étape par poste ou formation, dans l'ordre.
// `tools` : les outils ou domaines de l'étape, affichés en puces avec leur logo.
export const journey = [
  {
    id: 'bts',
    role: education[1].title,
    org: education[1].place,
    dates: education[1].dates,
    tools: ['Infrastructure', 'Systèmes', 'Réseaux'],
  },
  {
    id: 'edt',
    role: experience[2].role,
    org: experience[2].org,
    dates: experience[2].dates,
    tools: ['Rundeck', 'Red Hat', 'Scripts'],
    lead: experience[2].lead,
  },
  {
    id: 'csc',
    role: experience[1].role,
    org: experience[1].org,
    dates: experience[1].dates,
    tools: ['GLPI', 'VMware', 'Synology', 'Cisco'],
    lead: experience[1].lead,
  },
  {
    id: 'gouv',
    role: experience[0].role,
    org: experience[0].org,
    dates: experience[0].dates,
    tools: ['Cloudflare Zero Trust', 'Microsoft Entra ID', 'Microsoft Intune', 'PowerShell', 'HarfangLab', 'GLPI'],
    lead: experience[0].lead,
    points: experience[0].points,
  },
  {
    id: 'epitech',
    role: education[0].title,
    org: education[0].place,
    dates: education[0].dates,
    status: 'En cours',
    tools: ['Cloud', 'Alternance'],
  },
];

// Preuves posées autour du nom, dans le premier écran.
export const proofs = [
  { icon: 'cloudflare', tag: 'Cloudflare Zero Trust', title: 'Plus de 3\u202f000 utilisateurs', source: 'Gouvernement de la Polynésie française' },
  { icon: 'ansible', tag: 'Ansible', title: 'Configuration d’un serveur Debian', source: 'Bootcamp Sysadmin' },
  { icon: 'docker', tag: 'Docker', title: 'Services hébergés derrière Cloudflare Tunnel', source: 'Infrastructure personnelle' },
  { icon: 'graduation', tag: 'Formation', title: 'Master of Science Cloud', source: 'EPITECH Paris · 2026\u00a0– 2029' },
];

export const projects = [
  {
    id: 'infra',
    title: 'Héberger mes services sur un NAS, derrière Cloudflare',
    phrase: 'mon propre hébergement.',
    text: 'Je publie mes applications Docker sans exposer directement mon NAS à Internet.',
    detail: 'Chez moi, je gère mes conteneurs Docker avec Arcane. Cloudflare Tunnel publie mes applications sans exposer directement le NAS. Zero Trust contrôle les accès et j’administre le NAS via un VPN WireGuard.',
    tags: ['Docker', 'Cloudflare Tunnel', 'Zero Trust', 'WireGuard', 'Arcane'],
  },
  {
    id: 'ansible',
    title: 'Configurer un serveur Debian avec Ansible',
    phrase: 'un serveur par le code.',
    text: 'Au Bootcamp Sysadmin, j’ai automatisé la création des comptes Linux et le déploiement de MariaDB.',
    detail: 'Au Bootcamp Sysadmin, j’ai écrit un playbook Ansible et réparti la configuration en rôles. Ils installent les paquets, créent les comptes Linux, déploient MariaDB et démarrent les services.',
    tags: ['Ansible', 'Debian', 'MariaDB', 'Bash'],
  },
  {
    id: 'obsidian',
    title: 'Donner une mémoire à un assistant IA',
    phrase: 'une mémoire pour l’IA.',
    text: 'L’assistant retrouve le contexte de nos échanges dans mes notes Obsidian.',
    detail: 'J’ai relié mon coffre Obsidian à un assistant IA. Chaque échange y est enregistré pour que l’assistant puisse reprendre la conversation à partir de mes notes Markdown.',
    tags: ['Obsidian', 'Assistant IA', 'Markdown'],
  },
  {
    id: 'jobboard',
    title: 'Construire un site de recherche d’alternance en équipe',
    phrase: 'un site, en équipe.',
    text: 'L’interface React communique avec le serveur via une API.',
    detail: 'Nous avons développé l’interface en React et une API côté serveur pour lire et écrire dans la base de données.',
    note: 'Prix de la meilleure présentation à EPITECH.',
    tags: ['React', 'JavaScript', 'API', 'Git'],
  },
];

export const stack = [
  { group: 'Cloud et accès', items: ['Cloudflare Zero Trust', 'Cloudflare Tunnel', 'Microsoft Entra ID'] },
  { group: 'Conteneurs et virtualisation', items: ['Docker', 'Arcane', 'Proxmox', 'VMware', 'Hyper-V'] },
  { group: 'Automatisation', items: ['Ansible', 'PowerShell', 'Bash', 'Python', 'Rundeck', 'n8n', 'Git'] },
  { group: 'Réseaux et sécurité', items: ['Cisco', 'Routage IP', 'DNS / DHCP', 'FortiGate', 'OPNsense', 'WireGuard', 'HarfangLab'] },
  { group: 'Systèmes et stockage', items: ['Debian', 'Ubuntu', 'Red Hat', 'Microsoft Intune', 'Synology', 'TrueNAS'] },
];

export const certifications = [
  { label: 'Cloud Computing 101', program: 'AWS Educate', org: 'AWS', logo: 'aws.svg' },
  { label: 'Getting Started with Networking', program: 'AWS Educate', org: 'AWS', logo: 'aws.svg' },
  { label: 'AWS Cloud Foundations', org: 'AWS', logo: 'aws.svg', pending: true },
  { label: 'SecNumacadémie', org: 'ANSSI', logo: 'secnumacademie.svg' },
  { label: 'SENS CYBER', org: 'Cybermalveillance.gouv.fr', logo: 'sens-cyber.png' },
  { label: 'PIX', org: 'GIP Pix', logo: 'pix.svg' },
  { label: 'Google Cloud Computing Foundations', org: 'Google Cloud', logo: 'google-cloud.png', pending: true },
];

export const facts = [
  ['Basé en', 'Île-de-France'],
  ['Langues', 'Français, anglais B2'],
  ['Permis', 'A et B'],
];

export const alternance = {
  start: 'Janvier 2027',
  duration: '2 à 3 ans',
  company: 4,
  school: 2,
  where: 'Île-de-France',
  school_name: 'EPITECH Paris',
};
