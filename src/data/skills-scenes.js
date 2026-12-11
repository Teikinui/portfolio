// Schémas de la section Compétences : positions dans un viewBox 480x320, liens, parcours des boutons d'action.
// Les outils viennent de `stack` (content.js) ; les phrases ne reprennent que le parcours et les projets, sinon le rôle générique de l'outil.
import { iso } from '../components/scene/iso.js';

export const VB_D = [0, 44, 480, 268];
export const VB_M = [0, 0, 360, 490];

export const toolFacts = {
  'Cloudflare Zero Trust': 'Au Gouvernement de la Polynésie française : migration des applications locales vers Zero Trust, pour plus de 3 000 utilisateurs.',
  'Cloudflare Tunnel': 'Dans mon projet NAS : un tunnel Cloudflare publie mes applications Docker.',
  'Microsoft Entra ID': 'Annuaire d’identités Microsoft : il établit qui est l’utilisateur avant de lui ouvrir l’accès.',
  Docker: 'Dans mon projet NAS : mes applications tournent en conteneurs Docker. Un clic sur un conteneur le démarre ou l’arrête.',
  Arcane: 'Dans mon projet NAS : Arcane sert à piloter les conteneurs Docker.',
  Proxmox: 'Hyperviseur : il fait tourner des machines virtuelles sur un serveur.',
  VMware: 'Chez Chang Sang Consulting : préparation d’un serveur VMware avec un NAS Synology et un commutateur Cisco.',
  'Hyper-V': 'Hyperviseur de Microsoft : il fait tourner des machines virtuelles.',
  Ansible: 'Dans mon projet Bootcamp Sysadmin : un playbook et ses rôles configurent un serveur Debian.',
  PowerShell: 'Au Gouvernement : scripts PowerShell pour installer les applications du parc via Microsoft Intune.',
  Bash: 'Dans mon projet de serveur Debian configuré avec Ansible.',
  Python: 'Langage de script : il automatise des tâches répétitives.',
  Rundeck: 'À Électricité de Tahiti : mise en place d’un serveur Rundeck sous Red Hat pour automatiser les scripts d’administration.',
  n8n: 'Outil d’automatisation : il enchaîne des tâches entre plusieurs services.',
  Git: 'Il garde l’historique du code : mon portfolio est versionné sur GitHub.',
  Cisco: 'Chez Chang Sang Consulting : préparation d’un serveur VMware avec un NAS Synology et un commutateur Cisco.',
  'Routage IP': 'Le routeur choisit le chemin des paquets d’un réseau à l’autre.',
  'DNS / DHCP': 'DHCP donne une adresse aux postes ; DNS traduit les noms en adresses.',
  FortiGate: 'Pare-feu : il filtre ce qui entre et sort du réseau.',
  OPNsense: 'Pare-feu et routeur libre : il filtre ce qui entre et sort du réseau.',
  WireGuard: 'Dans mon projet NAS : l’administration passe par un VPN WireGuard.',
  HarfangLab: 'Au Gouvernement : analyse des alertes de l’EDR HarfangLab pour le suivi des incidents.',
  Debian: 'Dans mon projet Ansible : configuration d’un serveur Debian.',
  Ubuntu: 'Distribution Linux pour serveurs et postes.',
  'Red Hat': 'À Électricité de Tahiti : le serveur Rundeck tournait sous Red Hat.',
  'Microsoft Intune': 'Au Gouvernement : installation des applications du parc via Microsoft Intune, avec des scripts PowerShell.',
  Synology: 'Chez Chang Sang Consulting : un NAS Synology préparé avec un serveur VMware.',
  TrueNAS: 'Système libre pour construire un NAS : il stocke et partage les fichiers.',
};

// Chaque nœud a deux positions : `x, y` (bureau, viewBox 480x268) et `m` (mobile, viewBox 360 de large, schéma en colonnes).
const n = (id, kind, x, y, label, tools = [], o = {}) => ({ id, kind, x, y, label: label ? label.split('|') : [], tools, ...o });

// Conteneurs posés sur l'hôte : position écran calculée depuis la grille isométrique de l'hôte.
const ctGrid = [[-1.9, -1.5], [0.1, -1.5], [-1.9, 0.3], [0.1, 0.3]];
const ctPos = ([gx, gy], H) => { const [a, b] = iso(gx + 0.8, gy + 0.7, 2.2); return [Math.round(H.x + a * H.s), Math.round(H.y + b * H.s)]; };
const HD = { x: 292, y: 210, s: 1.7 };
const HM = { x: 180, y: 292, s: 1.9 };
const ct = (i) => {
  const [x, y] = ctPos(ctGrid[i], HD), [mx, my] = ctPos(ctGrid[i], HM);
  return n(`ct${i}`, 'ct', x, y, i === 1 ? 'Conteneurs Docker' : '', ['Docker'], { s: HD.s, ct: true, ay: 30, m: [mx, my, HM.s], ...(i === 1 ? { lx: HD.x - x, ly: 106 - y, mlx: HM.x - mx, mly: 155 - my } : {}) });
};

export const families = [
  {
    id: 'cloud', group: 'Cloud et accès', mode: 'run', vbm: 490,
    label: 'Schéma animé : un utilisateur s’identifie avec Microsoft Entra ID, Cloudflare Zero Trust vérifie l’accès, puis un tunnel Cloudflare publie l’application. Un utilisateur bloqué se heurte à une barrière « Accès refusé ».',
    nodes: [
      n('user', 'person', 62, 112, 'Utilisateurs', [], { m: [80, 60] }),
      n('entra', 'idcard', 240, 112, 'Microsoft|Entra ID', ['Microsoft Entra ID'], { m: [260, 60] }),
      n('zt', 'shield', 418, 112, 'Cloudflare|Zero Trust', ['Cloudflare Zero Trust'], { key: true, m: [260, 240] }),
      n('tun', 'tunnel', 418, 252, 'Tunnel|Cloudflare', ['Cloudflare Tunnel'], { m: [260, 420] }),
      n('app', 'app', 62, 252, 'Application', [], { m: [80, 420] }),
    ],
    links: [
      { a: 'user', b: 'entra', verb: 's’identifie', dy: -14, m: { m1: 46, m2: 46, dy: -14 } },
      { a: 'entra', b: 'zt', verb: 'se prouve', dy: -14, m1: 40, m2: 44, m: { m1: 80, m2: 38, dx: 48, dy: 0 } },
      { a: 'zt', b: 'tun', verb: 'autorise', dx: -40, dy: 0, gate: 1, m1: 62, m2: 30, m: { m1: 80, m2: 36, dx: 48, dy: 0 } },
      { a: 'tun', b: 'app', verb: 'publie', dy: -14, gate: 1, m1: 44, m2: 34, m: { m1: 46, m2: 40, dy: -14 } },
    ],
    deny: { x: 418, y: 186, m: [260, 343], t: 'Accès refusé' },
    actions: [
      { id: 'allow', label: 'Simuler un accès autorisé', pressed: true },
      { id: 'block', label: 'Simuler un accès bloqué', pressed: false },
    ],
    routes: { allow: ['user', 'entra', 'zt', 'tun', 'app'], block: ['user', 'entra', 'zt'] },
    msgs: {
      allow: ['app', 'Accès autorisé : Zero Trust laisse passer la demande, le tunnel la publie jusqu’à l’application.'],
      block: ['app', 'Accès refusé : Zero Trust arrête la demande, l’application reste hors d’atteinte.'],
    },
  },
  {
    id: 'containers', group: 'Conteneurs et virtualisation', mode: 'containers', vbm: 440,
    label: 'Schéma animé : un hôte de virtualisation (Proxmox, VMware, Hyper-V) porte quatre conteneurs Docker qui échangent des paquets, pilotés depuis la console Arcane. Un clic sur un conteneur le démarre ou l’arrête.',
    nodes: [
      n('host', 'host', HD.x, HD.y, 'Hôte de|virtualisation', ['Proxmox', 'VMware', 'Hyper-V'], { s: HD.s, ly: 62, m: [HM.x, HM.y, HM.s], mly: 84 }),
      ct(0), ct(1), ct(2), ct(3),
      n('arcane', 'console', 62, 112, 'Console|Arcane', ['Arcane'], { key: true, m: [80, 60] }),
    ],
    links: [
      { a: 'arcane', b: 'ct2', verb: 'pilote', dy: -14, m1: 40, m2: 40, m: { m1: 84, m2: 44, dx: -27, dy: 0 } },
      { a: 'ct0', b: 'ct1', verb: '', m1: 8, m2: 8, pk: 'ct0 ct1', m: { m1: 10, m2: 10 } },
      { a: 'ct2', b: 'ct3', verb: '', m1: 8, m2: 8, pk: 'ct2 ct3', m: { m1: 10, m2: 10 } },
    ],
    actions: [{ id: 'toggle', label: 'Arrêter / démarrer un conteneur' }],
    msgs: { off: 'Conteneur arrêté : il n’échange plus de paquets.', on: 'Conteneur démarré : il échange de nouveau des paquets.' },
  },
  {
    id: 'automation', group: 'Automatisation', mode: 'run', vbm: 490,
    label: 'Schéma animé : un commit Git déclenche la chaîne (n8n, Rundeck), qui lance des scripts PowerShell, Bash, Python et des playbooks Ansible ; les trois serveurs configurés passent au vert.',
    nodes: [
      n('git', 'commits', 62, 112, 'Commit|Git', ['Git'], { m: [80, 60] }),
      n('pipe', 'pipe', 240, 112, 'Chaîne|n8n · Rundeck', ['n8n', 'Rundeck'], { key: true, m: [260, 60] }),
      n('tasks', 'tasks', 418, 112, 'Scripts et|playbooks', ['PowerShell', 'Bash', 'Python', 'Ansible'], { m: [260, 240] }),
      n('servers', 'racks', 240, 252, 'Serveurs', [], { ly: 40, m: [180, 420], mly: 46 }),
    ],
    links: [
      { a: 'git', b: 'pipe', verb: 'déclenche', dy: -14, m: { m1: 44, m2: 46, dy: -14 } },
      { a: 'pipe', b: 'tasks', verb: 'lance', dy: -14, m: { m1: 80, m2: 38, dx: 36, dy: 0 } },
      { a: 'tasks', b: 'servers', verb: 'configurent', dx: 40, dy: -2, m1: 36, m2: 52, m: { m1: 80, m2: 56, dx: 70, dy: 0 } },
    ],
    actions: [{ id: 'run', label: 'Lancer la chaîne' }],
    routes: { run: ['git', 'pipe', 'tasks', 'servers'] },
    msgs: { run: ['servers', 'Chaîne terminée : les serveurs sont configurés.'] },
  },
  {
    id: 'network', group: 'Réseaux et sécurité', mode: 'run', vbm: 490,
    label: 'Schéma animé : le DHCP et le DNS donnent une adresse et résolvent les noms, le pare-feu (FortiGate, OPNsense) filtre, le routeur Cisco envoie vers Internet. Un tunnel WireGuard ouvre l’accès à l’administrateur, une sonde HarfangLab surveille.',
    nodes: [
      n('dhcp', 'rack1', 62, 112, 'DHCP / DNS', ['DNS / DHCP'], { m: [80, 60] }),
      n('fw', 'wall', 182, 112, 'Pare-feu', ['FortiGate', 'OPNsense'], { key: true, m: [260, 60] }),
      n('router', 'router', 300, 112, 'Routeur', ['Cisco', 'Routage IP'], { m: [260, 240] }),
      n('inet', 'cloud', 418, 112, 'Internet', [], { m: [260, 420] }),
      n('edr', 'probe', 110, 252, 'Sonde|HarfangLab', ['HarfangLab'], { m: [80, 240] }),
      n('wg', 'key', 340, 252, 'Tunnel|WireGuard', ['WireGuard'], { m: [80, 420] }),
    ],
    links: [
      { a: 'dhcp', b: 'fw', verb: 'demande', dy: -16, m1: 36, m2: 34, m: { m1: 46, m2: 46, dy: -14 } },
      { a: 'fw', b: 'router', verb: 'autorise', dy: -16, m1: 34, m2: 34, m: { m1: 66, m2: 44, dx: 44, dy: 0 } },
      { a: 'router', b: 'inet', verb: 'route', dy: -16, m1: 34, m2: 38, m: { m1: 80, m2: 36, dx: 34, dy: 0 } },
      { a: 'inet', b: 'wg', verb: 'chiffre', dx: 34, dy: 0, cls: 'lk--adm', m1: 30, m2: 30, m: { m1: 46, m2: 40, dy: -14 } },
      { a: 'wg', b: 'fw', verb: 'accède', dx: -22, dy: 4, cls: 'lk--adm', m1: 30, m2: 36, m: { m1: 40, m2: 76, dx: 18, dy: 40 } },
      { a: 'edr', b: 'fw', verb: 'surveille', dx: -34, dy: 0, cls: 'lk--back', m1: 30, m2: 36, m: { m1: 40, m2: 46, dx: -20, dy: -10 } },
    ],
    actions: [{ id: 'run', label: 'Envoyer un paquet' }],
    routes: { run: ['dhcp', 'fw', 'router', 'inet'] },
    msgs: { run: ['inet', 'Paquet arrivé : le pare-feu l’a filtré, le routeur l’a envoyé vers Internet.'] },
  },
  {
    id: 'systems', group: 'Systèmes et stockage', mode: 'run', vbm: 320,
    label: 'Exemple de déploiement : Microsoft Intune installe une application sur les postes. L’application interroge un serveur Linux (Debian, Ubuntu, Red Hat), qui stocke ses données sur un NAS (Synology, TrueNAS).',
    nodes: [
      n('intune', 'cube', 80, 112, 'Microsoft|Intune', ['Microsoft Intune'], { key: true, m: [80, 60] }),
      n('postes', 'laptops', 340, 112, 'Postes', [], { m: [262, 60] }),
      n('linux', 'rack2', 340, 252, 'Serveur|Linux', ['Debian', 'Ubuntu', 'Red Hat'], { m: [262, 250] }),
      n('nas', 'nas', 80, 252, 'NAS', ['Synology', 'TrueNAS'], { m: [80, 250] }),
    ],
    links: [
      { a: 'intune', b: 'postes', verb: 'déploie', dy: -16, m1: 40, m2: 60, m: { m1: 46, m2: 64, dy: -14 } },
      { a: 'postes', b: 'linux', verb: 'interrogent', dx: -42, dy: 0, m1: 62, m2: 28, m: { m1: 68, m2: 28, dx: -49, dy: 0 } },
      { a: 'linux', b: 'nas', verb: 'stocke', dy: -16, m1: 39, m2: 51, m: { m1: 39, m2: 51, dy: -14 } },
    ],
    actions: [{ id: 'run', label: 'Simuler un déploiement' }],
    routes: { run: ['intune', 'postes', 'linux', 'nas'] },
    msgs: { run: ['nas', 'Application déployée sur les postes. Le serveur Linux traite la demande et stocke les données sur le NAS.'] },
  },
];

// Géométrie d'un lien (écarté des objets) pour la disposition `d` (bureau) ou `m` (mobile) : points, et position du verbe.
export function linkGeom(fam, l, mode = 'd') {
  const o = mode === 'm' ? l.m : l;
  const at = (id) => { const nd = fam.nodes.find((x) => x.id === id); const [x, y] = mode === 'm' ? nd.m : [nd.x, nd.y]; return [x, y - (nd.ct ? 18 : 14)]; };
  const [x1, y1] = at(l.a), [x2, y2] = at(l.b);
  const d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d;
  const m1 = o.m1 ?? 36, m2 = o.m2 ?? 40;
  const [a, b, c, e] = [x1 + ux * m1, y1 + uy * m1, x2 - ux * m2, y2 - uy * m2].map(Math.round);
  return { x1: a, y1: b, x2: c, y2: e, vx: Math.round((a + c) / 2 + (o.dx ?? 0)), vy: Math.round((b + e) / 2 + (o.dy ?? -9)) };
}
