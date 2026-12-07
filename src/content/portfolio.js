export const portfolio = {
  name: 'Teikinui Decian',
  role: 'Apprenti architecte cloud',
  headline: 'Apprenti architecte cloud, orienté systèmes, réseau et sécurité.',
  intro: 'Je construis des environnements fiables, sécurisés et automatisables, du réseau jusqu’aux services exposés.',
  availability: 'Disponible dès janvier 2027 · Île-de-France',
  location: 'Évry-Courcouronnes · France',
  email: 'teikinui.decian@gmail.com',
  links: {
    email: 'mailto:teikinui.decian@gmail.com',
    linkedin: 'https://linkedin.com/in/teikinui-decian',
    github: 'https://github.com/Teikinui',
  },
  capabilities: [
    ['01', 'Cloud & accès', 'Cloudflare Zero Trust, Tunnel, Entra ID'],
    ['02', 'Conteneurs', 'Docker, Arcane, VMware, Proxmox'],
    ['03', 'Systèmes & réseau', 'Linux, Cisco, DNS, DHCP, VPN'],
    ['04', 'Sécurité', 'FortiGate, OPNsense, WireGuard, SOC'],
    ['05', 'Automatisation', 'Ansible, PowerShell, Bash, Python'],
  ],
  experience: [
    { period: '2024 — 2026', role: 'Technicien en sécurité opérationnelle', company: 'Gouvernement de la Polynésie française', detail: 'Accès Cloudflare Zero Trust, migration d’applications pour plus de 3 000 utilisateurs, automatisation Intune et suivi des incidents.' },
    { period: '2024', role: 'Technicien support N1/N2', company: 'Chang Sang Consulting', detail: 'Diagnostic GLPI, installations sur site et préparation d’un environnement VMware avec NAS Synology et commutateur Cisco.' },
    { period: '2023', role: 'Technicien administrateur réseau', company: 'Électricité de Tahiti', detail: 'Mise en place de Rundeck sous Red Hat et adaptation de scripts d’administration.' },
  ],
  projects: [
    { id: 'P-01', title: 'Infrastructure personnelle sécurisée', kind: 'cloud / sécurité', description: 'Héberger des services Docker sur NAS, publier les applications via Cloudflare Zero Trust et sécuriser l’accès distant avec WireGuard.', stack: ['Docker', 'Cloudflare', 'WireGuard'] },
    { id: 'P-02', title: 'Automatisation Ansible', kind: 'systèmes / automation', description: 'Configurer un serveur Debian avec des playbooks et rôles pour les paquets, services, comptes Linux et MariaDB.', stack: ['Ansible', 'Debian', 'MariaDB'] },
    { id: 'P-03', title: 'Job Board', kind: 'application / équipe', description: 'Développer en équipe un site de recherche d’alternance avec une interface React et un back-end. Prix de la meilleure présentation à EPITECH.', stack: ['React', 'Back-end', 'Git'] },
    { id: 'P-04', title: 'Services Docker exposés', kind: 'déploiement / réseau', description: 'Exposer des sites et applications web hébergés en conteneurs et superviser leur fonctionnement avec Arcane.', stack: ['Docker', 'Arcane', 'Zero Trust'] },
    { id: 'P-05', title: 'NAS personnel', kind: 'stockage / réseau', description: 'Construire un espace de services auto-hébergés avec un accès distant chiffré et maîtrisé depuis un conteneur Docker.', stack: ['NAS', 'Docker', 'WireGuard'] },
    { id: 'P-06', title: 'Obsidian + assistant IA', kind: 'outillage / IA', description: 'Relier des notes à un assistant IA afin de lui fournir une mémoire persistante entre les échanges.', stack: ['Obsidian', 'IA', 'Automation'] },
  ],
  education: [
    ['2026 — 2029', 'EPITECH Paris', 'Master of Science Cloud'],
    ['2022 — 2024', 'BTS SIO · option SISR', 'Systèmes, réseaux et infrastructure'],
  ],
  certifications: ['AWS Cloud Foundations', 'Google Cloud Computing Foundations', 'AWS Educate', 'SecNumacadémie', 'SENS CYBER', 'PIX'],
}
