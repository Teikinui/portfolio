import { journey, projects, stack } from './content.js';

// A source is attached only when its own copy names the tool (or a documented alias).
const aliases = { 'Microsoft Entra ID': ['Entra ID'], 'Microsoft Intune': ['Intune'], 'Cloudflare Zero Trust': ['Zero Trust'], 'DNS / DHCP': ['DNS', 'DHCP'] };
const roles = {
  'Microsoft Entra ID': 'Annuaire d’identités pour vérifier qui demande l’accès.',
  Proxmox: 'Plateforme de virtualisation des machines et de leurs ressources.',
  'Hyper-V': 'Hyperviseur pour exécuter des machines virtuelles.',
  Python: 'Langage de script pour automatiser des tâches.',
  n8n: 'Orchestrateur visuel de tâches et de services.',
  'Routage IP': 'Achemine les paquets entre plusieurs réseaux.',
  'DNS / DHCP': 'DNS résout les noms ; DHCP attribue les adresses réseau.',
  FortiGate: 'Pare-feu qui filtre les flux réseau.',
  OPNsense: 'Pare-feu open source pour protéger les réseaux.',
  Ubuntu: 'Distribution Linux pour les postes et serveurs.',
  TrueNAS: 'Système de stockage et de partage de données.',
};
const sources = [
  ...journey.map((j) => ({ title: j.org, text: [j.lead, ...(j.points || [])].join(' '), keys: j.tools || [] })),
  ...projects.map((p) => ({ title: p.title, text: p.text, keys: p.tags || [] })),
];
export const toolFacts = Object.fromEntries(stack.flatMap((group) => group.items.map((tool) => {
  const names = [tool, ...(aliases[tool] || [])];
  const related = sources.filter((s) => names.some((n) => s.keys.includes(n) || s.text.includes(n)));
  const facts = related.map((s) => {
    const sentences = s.text.match(/[^.!?]+[.!?]?/g)?.map((part) => part.trim()) || [];
    const specific = sentences.find((line) => names.some((name) => line.includes(name)));
    return `${s.title} : ${specific || sentences[0]}`;
  });
  return [tool, facts.length ? facts.join(' · ') : (roles[tool] || `${tool} : outil de ${group.group.toLowerCase()}.`)];
})));
