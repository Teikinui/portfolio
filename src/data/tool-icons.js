// Icône de chaque outil cité sur la page (puces des étapes, des projets et des compétences).
// Logos quand l'outil en a un (logos.js), pictogramme sinon (pictos.js).
export const toolIcons = {
  // Cloud et accès
  'Cloudflare Zero Trust': 'cloudflare',
  'Cloudflare Tunnel': 'cloudflare',
  'Zero Trust': 'cloudflare',
  'Microsoft Entra ID': 'idcard',
  'Entra ID': 'idcard',
  // Conteneurs et virtualisation
  Docker: 'docker',
  Arcane: 'console',
  Proxmox: 'proxmox',
  VMware: 'vm',
  'Hyper-V': 'vm',
  // Automatisation
  Ansible: 'ansible',
  PowerShell: 'powershell',
  Bash: 'gnubash',
  Python: 'python',
  Rundeck: 'rundeck',
  n8n: 'n8n',
  Git: 'git',
  // Réseaux et sécurité
  Cisco: 'switch',
  'Routage IP': 'router',
  'DNS / DHCP': 'server',
  FortiGate: 'fortinet',
  OPNsense: 'opnsense',
  WireGuard: 'wireguard',
  HarfangLab: 'shield',
  // Systèmes et stockage
  Debian: 'debian',
  Ubuntu: 'ubuntu',
  'Red Hat': 'redhat',
  'Microsoft Intune': 'devices',
  Intune: 'devices',
  Synology: 'storage',
  TrueNAS: 'truenas',
  GLPI: 'ticket',
  // Projets
  MariaDB: 'mariadb',
  Obsidian: 'obsidian',
  'Assistant IA': 'bot',
  Markdown: 'markdown',
  React: 'react',
  JavaScript: 'javascript',
  API: 'api',
  // Domaines du BTS et du master
  Réseaux: 'router',
  Systèmes: 'server',
  Infrastructure: 'layers',
  Cloud: 'layers',
  Alternance: 'building',
  Scripts: 'code',
};

export const iconFor = (tool) => toolIcons[tool] ?? null;
