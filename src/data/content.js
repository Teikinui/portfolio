// Tout le contenu du site vient des CV. Rien n'est inventé.

export const person = {
  name: 'Teikinui Decian',
  role: 'apprenti architecte cloud',
  email: 'teikinui.decian@gmail.com',
  linkedin: 'https://www.linkedin.com/in/teikinui-decian',
  githubRepo: 'https://github.com/Teikinui/portfolio',
  cv: 'cv/CV_Teikinui_DECIAN_Architecte_Cloud.pdf',
};

// Le parcours, du plus ancien au plus récent : il sert de fil au récit de la page, de Tahiti à Paris.
// kind : 'study' (formation) ou 'work' (poste). `stat` met un chiffre du CV en avant.
export const journey = [
  {
    kind: 'study',
    dates: '2022 — 2024',
    title: 'BTS SIO, option SISR',
    org: 'La Mennais, Tahiti',
    lead: 'Solutions d’infrastructure, systèmes et réseaux : le point de départ.',
    story: '2022 · À La Mennais, je découvre comment réseaux et systèmes tiennent ensemble.',
    schema: [['Réseaux', 'Systèmes'], ['SISR*'], ['Infrastructure']],
  },
  {
    kind: 'work',
    dates: 'Mai — juin 2023',
    title: 'Technicien administrateur réseau',
    org: 'Électricité de Tahiti',
    lead: 'Mise en place d’un serveur Rundeck sous Red Hat et adaptation des scripts d’administration pour les automatiser.',
    tools: ['Rundeck', 'Red Hat'],
    story: '2023 · Premier stage : automatiser pour ne plus se répéter.',
    schema: [['Rundeck*'], ['Scripts'], ['Serveurs Red Hat']],
  },
  {
    kind: 'work',
    dates: 'Janv. — févr. 2024',
    title: 'Technicien support N1/N2',
    org: 'Chang Sang Consulting',
    lead: 'Incidents N1/N2 dans GLPI, installations sur site, et préparation d’un serveur VMware avec un NAS Synology et un commutateur Cisco.',
    tools: ['GLPI', 'VMware', 'Synology', 'Cisco'],
    story: '2024 · Je prends en charge un parc entier, du ticket au serveur.',
    schema: [['Utilisateurs'], ['GLPI*'], ['VMware', 'Synology', 'Cisco']],
  },
  {
    kind: 'work',
    dates: 'Nov. 2024 — août 2026',
    title: 'Technicien en sécurité opérationnelle',
    org: 'Gouvernement de la Polynésie française',
    lead: 'J’ai participé à la migration des applications locales vers Cloudflare Zero Trust, pour plus de 3 000 utilisateurs, et géré leurs accès.',
    stat: { value: '3 000+', label: 'utilisateurs concernés par la migration vers Cloudflare Zero Trust' },
    points: [
      'Scripts PowerShell pour installer les applications du parc via Microsoft Intune.',
      'Analyse des alertes de l’EDR HarfangLab et des journaux du SOC pour le suivi des incidents.',
      'Sécurisation des accès distants et traitement des tickets de sécurité dans GLPI.',
      'Campagnes de simulation de phishing pour sensibiliser les agents.',
    ],
    tools: ['Cloudflare Zero Trust', 'Entra ID', 'Intune', 'HarfangLab', 'PowerShell', 'GLPI'],
    story: 'Fin 2024 · Je sécurise les accès de 3 000 personnes.',
    schema: [['3 000 agents'], ['Cloudflare Zero Trust*'], ['Applications locales']],
  },
  {
    kind: 'study',
    dates: '2026 — 2029',
    title: 'Master of Science Cloud',
    org: 'EPITECH Paris',
    lead: 'En alternance à partir de janvier 2027 : 4 semaines en entreprise, 2 semaines à l’école.',
    now: true,
    story: '2026 · À Paris, je passe de l’infrastructure au cloud.',
    schema: [['Cours', 'Projets'], ['Cloud*'], ['Alternance 2027']],
  },
];

// Le fil conducteur : l’avion décolle de Tahiti et raconte l’histoire, une phrase par escale.
export const story = {
  hero: 'Tout commence à Tahiti.',
  parcours: 'Mon histoire, dans l’ordre.',
  formation: 'Apprendre, un palier après l’autre.',
  projets: 'Entre-temps, je construis mes propres systèmes.',
  competences: 'Voilà ce que j’en ai retenu.',
  contact: 'Atterrissage : la suite s’écrit avec vous.',
};

// Chaque projet porte un schéma d'architecture animé.
// nodes: x/y en unités du viewBox 480x300 (bureau), m: [x, y] pour le schéma vertical (mobile, 320 de large)
export const projects = [
  {
    id: 'infra',
    story: 'À la maison, j’héberge mes services derrière Cloudflare.',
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
    story: 'J’automatise un serveur Debian, de la première commande aux services.',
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
    story: 'Je donne une mémoire à un assistant IA.',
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
    story: 'En équipe, je construis un site pour trouver une alternance.',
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

export const certifications = [
  'SecNumacadémie (ANSSI)',
  'SENS CYBER',
  'PIX',
  'AWS Educate · Cloud Computing 101',
  'AWS Educate · Getting Started with Networking',
  'Google Cloud Computing Foundations (en cours)',
  'AWS Cloud Foundations (en cours)',
];

// La formation, du bas de l'escalier jusqu'au sommet : chaque marche s'appuie sur la précédente.
export const formation = {
  intro: 'Du BTS au Master of Science Cloud : la Prépa Master, sa Piscine et le Bootcamp Sysadmin en ouvrent le cursus, avant l’alternance.',
  steps: [
    { short: 'BTS SIO', title: 'BTS SIO, option SISR', org: 'La Mennais, Tahiti', dates: '2022 — 2024', lead: 'Solutions d’infrastructure, systèmes et réseaux', tags: ['Réseaux', 'Systèmes'] },
    { short: 'MSc Cloud', title: 'Master of Science Cloud', org: 'EPITECH Paris', dates: '2026 — 2029', lead: 'Le cloud, à Paris', tags: ['Ansible', 'Debian', 'MariaDB', 'Bash'], prepa: 'Prépa Master', piscine: 'Piscine', bootcamp: 'Bootcamp Sysadmin', key: true },
    { short: 'Alternance', title: 'Alternance', org: '', dates: 'janvier 2027', lead: '4 semaines en entreprise, 2 semaines à l’école', tags: [] },
  ],
};
