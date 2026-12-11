// Tout le contenu du site vient des CV. Rien n'est inventé.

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
    dates: 'Nov. 2024 — août 2026',
    lead: 'J’ai participé à la migration des applications locales vers Cloudflare Zero Trust, pour plus de 3 000 utilisateurs, et géré leurs accès.',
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
    dates: 'Janv. — févr. 2024',
    lead: 'Incidents N1/N2 dans GLPI, installations sur site, et préparation d’un serveur VMware avec un NAS Synology et un commutateur Cisco.',
  },
  {
    role: 'Technicien administrateur réseau',
    org: 'Électricité de Tahiti',
    dates: 'Mai — juin 2023',
    lead: 'Mise en place d’un serveur Rundeck sous Red Hat et adaptation des scripts d’administration pour les automatiser.',
  },
];

// Chaque projet porte un schéma d'architecture animé.
// nodes: x/y en unités du viewBox 480x300 (bureau), m: [x, y] pour le schéma vertical (mobile, 320 de large)
export const projects = [
  {
    id: 'infra',
    title: 'Héberger mes services sur un NAS, derrière Cloudflare',
    text: 'Mes applications tournent en conteneurs Docker sur un NAS. Elles sont publiées par un tunnel Cloudflare et protégées par Zero Trust ; l’administration passe par un VPN WireGuard.',
    tags: ['Docker', 'Cloudflare Tunnel', 'Zero Trust', 'WireGuard', 'Arcane'],
    nodes: {
      user: { x: 56, y: 70, label: 'Visiteur', m: [90, 34] },
      cf: { x: 240, y: 70, label: 'Cloudflare Zero Trust', key: true, m: [90, 150] },
      admin: { x: 56, y: 230, label: 'Admin', m: [250, 34] },
      wg: { x: 240, y: 230, label: 'WireGuard', m: [250, 150] },
      nas: { x: 420, y: 150, label: 'NAS · Docker', m: [170, 270] },
    },
    edges: [['user', 'cf'], ['cf', 'nas'], ['admin', 'wg'], ['wg', 'nas']],
  },
  {
    id: 'ansible',
    title: 'Configurer un serveur Debian avec Ansible',
    text: 'Un playbook et ses rôles installent les paquets, créent les comptes Linux, déploient MariaDB et lancent les services. Écrit pendant le Bootcamp Sysadmin.',
    tags: ['Ansible', 'Debian', 'MariaDB', 'Bash'],
    nodes: {
      pb: { x: 56, y: 150, label: 'Playbook', key: true, m: [160, 26] },
      r1: { x: 240, y: 42, label: 'Paquets', m: [16, 140] },
      r2: { x: 240, y: 114, label: 'Comptes', m: [112, 140] },
      r3: { x: 240, y: 186, label: 'MariaDB', m: [208, 140] },
      r4: { x: 240, y: 258, label: 'Services', m: [306, 140] },
      deb: { x: 420, y: 150, label: 'Debian', m: [160, 254] },
    },
    edges: [['pb', 'r1'], ['pb', 'r2'], ['pb', 'r3'], ['pb', 'r4'], ['r1', 'deb'], ['r2', 'deb'], ['r3', 'deb'], ['r4', 'deb']],
  },
  {
    id: 'obsidian',
    title: 'Donner une mémoire à un assistant IA',
    text: 'Mes notes Obsidian sont reliées à un assistant IA. Il s’appuie dessus pour garder le contexte d’un échange à l’autre, au lieu de repartir de zéro.',
    tags: ['Obsidian', 'Assistant IA', 'Markdown'],
    nodes: {
      notes: { x: 56, y: 150, label: 'Notes', m: [70, 26] },
      vault: { x: 200, y: 150, label: 'Coffre Obsidian', key: true, m: [70, 112] },
      ai: { x: 340, y: 150, label: 'Assistant IA', m: [70, 198] },
      chat: { x: 430, y: 60, label: 'Échange', m: [240, 155] },
      next: { x: 430, y: 240, label: 'Échange suivant', m: [70, 284] },
    },
    edges: [['notes', 'vault'], ['vault', 'ai'], ['ai', 'chat'], ['ai', 'next'], ['chat', 'vault']],
  },
  {
    id: 'jobboard',
    title: 'Construire un site de recherche d’alternance en équipe',
    text: 'Une interface React et un back-end, développés en équipe à EPITECH.',
    note: 'Prix de la meilleure présentation à EPITECH.',
    tags: ['React', 'JavaScript', 'API', 'Git'],
    nodes: {
      nav: { x: 56, y: 150, label: 'Navigateur', m: [70, 26] },
      react: { x: 180, y: 150, label: 'React', key: true, m: [230, 96] },
      api: { x: 304, y: 150, label: 'API', m: [70, 166] },
      db: { x: 424, y: 150, label: 'Base', m: [230, 236] },
    },
    edges: [['nav', 'react'], ['react', 'api'], ['api', 'db']],
  },
];

export const stack = [
  { group: 'Cloud et accès', items: ['Cloudflare Zero Trust', 'Cloudflare Tunnel', 'Microsoft Entra ID'] },
  { group: 'Conteneurs et virtualisation', items: ['Docker', 'Arcane', 'Proxmox', 'VMware', 'Hyper-V'] },
  { group: 'Automatisation', items: ['Ansible', 'PowerShell', 'Bash', 'Python', 'Rundeck', 'n8n', 'Git'] },
  { group: 'Réseaux et sécurité', items: ['Cisco', 'Routage IP', 'DNS / DHCP', 'FortiGate', 'OPNsense', 'WireGuard', 'HarfangLab'] },
  { group: 'Systèmes et stockage', items: ['Debian', 'Ubuntu', 'Red Hat', 'Microsoft Intune', 'Synology', 'TrueNAS'] },
];

export const education = [
  { title: 'Master of Science Cloud', place: 'EPITECH Paris', dates: '2026 — 2029', current: true, note: 'En alternance à partir de janvier 2027.' },
  { title: 'BTS SIO, option SISR', place: 'La Mennais, Tahiti', dates: '2022 — 2024', note: 'Solutions d’infrastructure, systèmes et réseaux.' },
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
