// Schémas d'architecture des étapes du parcours et des projets.
// Positions : `h` (disposition large) et `v` (disposition étroite) = [x, y, ancre de l'étiquette].
// Icônes : logos d'outils (logos.js) ou pictogrammes (pictos.js).
// Rien n'est inventé : chaque nœud et chaque verbe reprend le CV ou la description du projet.

export const stepMaps = {
  bts: {
    id: 'step-bts',
    label: 'Schéma : le BTS SIO, option SISR, à La Mennais (Tahiti), couvre trois domaines : les solutions d’infrastructure, les systèmes et les réseaux.',
    h: { w: 720, h: 320 },
    v: { w: 340, h: 450 },
    groups: [{ label: 'Option SISR', h: [440, 28, 270, 264], v: [14, 236, 312, 200] }],
    nodes: {
      bts: { label: 'BTS SIO|option SISR', sub: 'La Mennais, Tahiti', icon: 'graduation', key: true, h: [130, 160, 's'], v: [170, 60, 'e'] },
      infra: { label: 'Solutions|d’infrastructure', icon: 'layers', h: [520, 84, 'e'], v: [66, 318, 's'] },
      sys: { label: 'Systèmes', icon: 'server', h: [520, 160, 'e'], v: [170, 318, 's'] },
      net: { label: 'Réseaux', icon: 'router', h: [520, 236, 'e'], v: [274, 318, 's'] },
    },
    lines: [
      { stops: ['bts', 'infra'] },
      { stops: ['bts', 'sys'] },
      { stops: ['bts', 'net'] },
    ],
  },

  edt: {
    id: 'step-edt',
    label: 'Schéma : les scripts d’administration sont adaptés pour Rundeck, installé sur un serveur Red Hat, qui automatise l’administration.',
    h: { w: 720, h: 300 },
    v: { w: 340, h: 500 },
    groups: [{ label: 'Serveur Red Hat', h: [262, 60, 176, 196], v: [36, 176, 288, 150] }],
    nodes: {
      scripts: { label: 'Scripts|d’administration', icon: 'code', h: [100, 150, 's'], v: [100, 60, 'e'] },
      rundeck: { label: 'Rundeck', icon: 'rundeck', key: true, h: [350, 150, 's'], v: [100, 262, 'e'] },
      tasks: { label: 'Administration|automatisée', icon: 'tasks', h: [610, 150, 's'], v: [100, 440, 'e'] },
    },
    lines: [
      { stops: ['scripts', 'rundeck', 'tasks'], verbs: ['adaptés pour', 'automatise'] },
    ],
  },

  csc: {
    id: 'step-csc',
    label: 'Schéma : les incidents arrivent en tickets GLPI et sont traités en support N1 et N2 ; à côté, un serveur VMware et un NAS Synology sont reliés par un commutateur Cisco.',
    h: { w: 720, h: 370 },
    v: { w: 340, h: 620 },
    groups: [{ label: 'Serveur préparé', h: [40, 196, 640, 160], v: [24, 318, 292, 290] }],
    nodes: {
      inc: { label: 'Incidents', icon: 'alert', h: [110, 92, 's'], v: [86, 50, 'e'] },
      glpi: { label: 'Tickets GLPI', icon: 'ticket', h: [360, 92, 's'], v: [86, 150, 'e'] },
      n12: { label: 'Support|N1 / N2', icon: 'headset', key: true, h: [610, 92, 's'], v: [86, 250, 'e'] },
      vm: { label: 'Serveur|VMware', icon: 'vm', h: [170, 270, 's'], v: [86, 386, 'e'] },
      cisco: { label: 'Commutateur|Cisco', icon: 'switch', h: [360, 270, 's'], v: [86, 470, 'e'] },
      nas: { label: 'NAS|Synology', icon: 'storage', h: [550, 270, 's'], v: [86, 554, 'e'] },
    },
    lines: [
      { stops: ['inc', 'glpi', 'n12'], verbs: ['ouverts dans', 'traités en'] },
      { stops: ['vm', 'cisco', 'nas'] },
    ],
  },

  gouv: {
    id: 'step-gouv',
    label: 'Schéma en trois blocs. Accès : plus de 3\u202f000 agents s’identifient avec Microsoft Entra ID ; Cloudflare Zero Trust autorise l’accès aux applications locales. Postes : des scripts PowerShell passent par Microsoft Intune pour installer les postes du parc. Détection : l’EDR HarfangLab et les journaux du SOC alimentent les tickets GLPI.',
    h: { w: 720, h: 488 },
    v: { w: 340, h: 1016 },
    verbsV: false,
    groups: [
      { label: 'Accès des agents', h: [16, 16, 688, 144], v: [12, 12, 316, 380] },
      { label: 'Déploiement des postes', h: [16, 172, 688, 144], v: [12, 408, 316, 296] },
      { label: 'Détection et suivi', h: [16, 328, 688, 144], v: [12, 720, 316, 284] },
    ],
    nodes: {
      agents: { label: 'Agents', sub: 'plus de 3\u202f000', icon: 'users', h: [148, 82, 's'], v: [74, 84, 'e'] },
      entra: { label: 'Microsoft|Entra ID', icon: 'idcard', h: [288, 82, 's'], v: [74, 168, 'e'] },
      zt: { label: 'Cloudflare|Zero Trust', icon: 'cloudflare', key: true, h: [428, 82, 's'], v: [74, 252, 'e'] },
      apps: { label: 'Applications|locales', icon: 'app', h: [568, 82, 's'], v: [74, 336, 'e'] },
      ps: { label: 'Scripts|PowerShell', icon: 'powershell', h: [218, 238, 's'], v: [74, 480, 'e'] },
      intune: { label: 'Microsoft|Intune', icon: 'devices', h: [358, 238, 's'], v: [74, 564, 'e'] },
      postes: { label: 'Postes|du parc', icon: 'laptop', h: [498, 238, 's'], v: [74, 648, 'e'] },
      edr: { label: 'EDR|HarfangLab', icon: 'shield', h: [218, 394, 's'], v: [74, 792, 'e'] },
      soc: { label: 'Journaux|du SOC', icon: 'pulse', h: [358, 394, 's'], v: [74, 876, 'e'] },
      tickets: { label: 'Tickets GLPI', icon: 'ticket', h: [498, 394, 's'], v: [74, 960, 'e'] },
    },
    lines: [
      { stops: ['agents', 'entra', 'zt', 'apps'], verbs: ['s’identifient', 'confirme', 'autorise'] },
      { stops: ['ps', 'intune', 'postes'], verbs: ['confiés à', 'installe'] },
      { stops: ['edr', 'soc', 'tickets'], verbs: ['alertes', 'incidents'] },
    ],
  },

  epitech: {
    id: 'step-epitech',
    label: 'Schéma de l’alternance : l’apprenti architecte cloud passe 2 semaines à l’école, à EPITECH Paris en Master of Science Cloud, puis 4 semaines dans votre entreprise, à partir de janvier 2027.',
    h: { w: 720, h: 300 },
    v: { w: 340, h: 470 },
    nodes: {
      school: { label: 'EPITECH Paris', sub: 'Master of Science Cloud', icon: 'graduation', h: [110, 150, 's'], v: [110, 60, 'e'] },
      me: { label: 'Apprenti|architecte cloud', icon: 'user', key: true, h: [360, 150, 's'], v: [110, 228, 'e'] },
      company: { label: 'Votre entreprise', sub: 'dès janvier 2027', icon: 'building', next: true, h: [610, 150, 's'], v: [110, 400, 'e'] },
    },
    lines: [
      { stops: ['me', 'school'], verbs: [{ t: '2 semaines à l’école', side: 'above' }] },
      { stops: ['me', 'company'], verbs: [{ t: '4 semaines en entreprise', side: 'above' }] },
    ],
  },
};

export const projectMaps = {
  infra: {
    id: 'project-infra',
    label: 'Schéma : un visiteur fait une demande, Cloudflare Zero Trust l’autorise, un tunnel Cloudflare la publie jusqu’au NAS, chez moi, qui fait tourner les conteneurs Docker. Voie séparée : l’administrateur s’authentifie avec WireGuard pour accéder au NAS.',
    h: { w: 720, h: 436 },
    v: { w: 340, h: 660 },
    groups: [
      { label: 'Cloudflare', h: [210, 26, 300, 168], v: [20, 124, 190, 206] },
      { label: 'Chez moi', h: [226, 212, 484, 214], v: [92, 384, 238, 262] },
    ],
    nodes: {
      visitor: { label: 'Visiteur', icon: 'user', h: [80, 104, 's'], v: [70, 44, 'e'] },
      zt: { label: 'Zero Trust', icon: 'cloudflare', key: true, h: [290, 104, 's'], v: [70, 190, 'e'] },
      tunnel: { label: 'Tunnel', icon: 'cloudflare', h: [440, 104, 's'], v: [70, 290, 'e'] },
      nas: { label: 'NAS', icon: 'storage', h: [620, 254, 'e'], v: [150, 456, 'w'] },
      cts: { label: 'Conteneurs Docker', sub: 'pilotés par Arcane', icon: 'docker', h: [620, 350, 's'], v: [150, 580, 'e'] },
      admin: { label: 'Admin', icon: 'user', h: [80, 312, 's'], v: [286, 44, 'w'] },
      wg: { label: 'WireGuard', icon: 'wireguard', h: [310, 312, 's'], v: [286, 190, 'w'] },
    },
    lines: [
      { stops: ['visitor', 'zt', 'tunnel', 'nas'], verbs: ['demande', 'autorise', { t: 'publie', h: 'below', v: 'below' }], bend: ['hvh', 'hvh', { h: 'hv', v: 'vhv' }] },
      { stops: ['admin', 'wg', 'nas'], verbs: [{ t: 's’authentifie', v: 'left' }, { t: 'accède', v: 'left' }], bend: ['hvh', { h: 'hvh', v: 'vh' }] },
      { stops: ['nas', 'cts'], verbs: [{ t: 'fait tourner', side: 'right' }] },
    ],
  },

  ansible: {
    id: 'project-ansible',
    label: 'Schéma : un playbook Ansible et ses rôles installent les paquets, créent les comptes Linux, déploient MariaDB et lancent les services sur un serveur Debian.',
    h: { w: 720, h: 380 },
    v: { w: 340, h: 600 },
    groups: [{ label: 'Serveur Debian', h: [392, 30, 314, 334], v: [36, 128, 292, 458] }],
    nodes: {
      pb: { label: 'Playbook', sub: 'et ses rôles', icon: 'ansible', key: true, h: [110, 196, 's'], v: [170, 52, 'e'] },
      r1: { label: 'Paquets installés', icon: 'package', h: [480, 92, 'e'], v: [110, 200, 'e'] },
      r2: { label: 'Comptes Linux créés', icon: 'users', h: [480, 168, 'e'], v: [110, 300, 'e'] },
      r3: { label: 'MariaDB déployée', icon: 'mariadb', h: [480, 244, 'e'], v: [110, 400, 'e'] },
      r4: { label: 'Services lancés', icon: 'gear', h: [480, 320, 'e'], v: [110, 500, 'e'] },
    },
    lines: [
      { stops: ['pb', 'r1'] },
      { stops: ['pb', 'r2'] },
      { stops: ['pb', 'r3'] },
      { stops: ['pb', 'r4'] },
    ],
    linesV: [
      { stops: ['pb', 'r1', 'r2', 'r3', 'r4'] },
    ],
  },

  obsidian: {
    id: 'project-obsidian',
    label: 'Schéma : mes notes sont rangées dans un coffre Obsidian, qui donne le contexte à un assistant IA ; chaque échange est mémorisé dans le coffre, et l’échange suivant reprend à partir de ce contexte.',
    h: { w: 720, h: 340 },
    v: { w: 340, h: 560 },
    nodes: {
      notes: { label: 'Notes', icon: 'notes', h: [84, 232, 's'], v: [110, 50, 'w'] },
      vault: { label: 'Coffre|Obsidian', icon: 'obsidian', key: true, h: [274, 232, 's'], v: [110, 190, 'w'] },
      ai: { label: 'Assistant|IA', icon: 'bot', h: [464, 232, 's'], v: [110, 340, 'w'] },
      next: { label: 'Échange|suivant', icon: 'chat', h: [640, 232, 's'], v: [110, 490, 'w'] },
      chat: { label: 'Échange', icon: 'chat', h: [464, 84, 'e'], v: [240, 265, 'e'] },
    },
    lines: [
      { stops: ['notes', 'vault', 'ai', 'next'], verbs: ['rangées dans', 'contexte', 'reprend'] },
      { stops: ['ai', { h: [464, 160], v: [240, 340] }, 'chat', { h: [274, 84], v: [240, 190] }, 'vault'], verbs: ['répond', 'mémorisé dans'], bend: 'hv' },
    ],
  },

  jobboard: {
    id: 'project-jobboard',
    label: 'Schéma : le navigateur charge l’interface React, côté front-end ; elle appelle l’API, côté back-end, qui lit et écrit dans la base de données.',
    h: { w: 720, h: 320 },
    v: { w: 340, h: 560 },
    groups: [
      { label: 'Front-end', h: [184, 60, 168, 214], v: [30, 140, 280, 128] },
      { label: 'Back-end', h: [376, 60, 330, 214], v: [30, 290, 280, 256] },
    ],
    nodes: {
      nav: { label: 'Navigateur', icon: 'browser', h: [84, 166, 's'], v: [100, 56, 'e'] },
      react: { label: 'Interface|React', icon: 'react', key: true, h: [268, 166, 's'], v: [100, 208, 'e'] },
      api: { label: 'API', icon: 'api', h: [460, 166, 's'], v: [100, 360, 'e'] },
      db: { label: 'Base de|données', icon: 'database', h: [622, 166, 's'], v: [100, 480, 'e'] },
    },
    lines: [
      { stops: ['nav', 'react', 'api', 'db'], verbs: ['charge', 'appelle', 'lit et écrit'] },
    ],
  },
};
