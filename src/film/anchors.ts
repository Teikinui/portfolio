/** Chaque compétence désigne une pièce réelle de la scène : point visé et rayon éclairé. */
import { domains } from '../content/portfolio';
import { gateZ, LANES, PLAQUES, TOOLS, ZONES, GANTRY_X } from '../experience/plan';
import { W, type V3 } from '../experience/world';

type Anchor = { at: V3; r: number };
const Z = ZONES, h = W.hall, g = W.gates, s = W.server, a = W.agent;
const zone = (id: keyof typeof Z, dy = 1.6, r = 9): Anchor => ({ at: [Z[id].c[0], Z[id].c[1] + dy, Z[id].c[2]], r });
const rackAt = (side: number, y: number, z: number, r = 1.6): Anchor => ({ at: [side * 2.55, h.y + y, z], r });
const gate = (i: number, angle: number, R = 7.3, r = 4): Anchor => ({ at: [g.x + Math.cos(angle) * R, g.y + Math.sin(angle) * R, gateZ(i) + 0.8], r });
const lane = (i: number, gantry: number, y = 3): Anchor => ({ at: [GANTRY_X[gantry], W.line[1] + y, LANES[i]], r: 5 });
const inServer = (x: number, z: number, y = 0.12): Anchor => ({ at: [0.9 + x, s[1] + y, s[2] + z], r: 0.7 });
const tool = (i: number): Anchor => ({ at: TOOLS[i % TOOLS.length], r: 3.4 }), page = (k: number): Anchor => { const t = (k / 12) * Math.PI * 2; return { at: [a[0] + Math.sin(t) * 7.4, a[1] - 5.8, a[2] + Math.cos(t) * 7.4], r: 2.4 }; };
const heart: Anchor = { at: [a[0], a[1], a[2] + 2.4], r: 5 };

const BY_NAME: Record<string, Record<string, Anchor>> = {
  cloud: {
    'AWS': zone('region', 5, 13), 'AWS Educate': zone('learn', 3.4), 'Cloudflare Zero Trust': { at: [Z.edge.c[0] + 4.4, Z.edge.c[1], Z.edge.c[2]], r: 8 }, 'Cloudflare Tunnel': { at: [-6.2, 3.4, -153.8], r: 7 },
    'Microsoft Entra ID': zone('entra', 5, 9), 'Microsoft Intune': zone('intune', 1.6, 10), 'Gestion des identités et des accès': zone('iam', 4, 9),
  },
  systems: {
    'Linux': rackAt(1, 4.6, -198.8), 'Debian': rackAt(1, 3.6, -198.8), 'Ubuntu': rackAt(1, 2.6, -198.8), 'Red Hat': rackAt(1, 5.6, -198.8), 'Windows': rackAt(1, 1.6, -198.8),
    'VMware': inServer(0.1, 0.1), 'Proxmox': inServer(0.1, -0.3), 'Hyper-V': inServer(-0.2, 0.2), 'Docker': inServer(0.3, 0.3), 'Arcane': inServer(0.4, -0.2),
    'Cisco': rackAt(1, 6.4, -198.8), 'Routage IP': rackAt(1, 6.7, -201.4), 'DNS': rackAt(1, 6.1, -201.4), 'DHCP': rackAt(1, 5.6, -201.4),
    'MariaDB': inServer(-0.9, 0.2), 'Synology': rackAt(1, 1, -201.4), 'TrueNAS': rackAt(1, 1.8, -201.4),
  },
  security: {
    'Cloudflare Zero Trust': gate(0, 0.9), 'Microsoft Entra ID': gate(1, 0.2), 'FortiGate': gate(0, 0), 'OPNsense': gate(0, -0.6), 'WireGuard': { at: [g.x + 0.6, g.y - 0.6, gateZ(1)], r: 5 },
    'EDR HarfangLab': gate(1, 0.9), 'Analyse des journaux SOC': gate(1, -0.8), 'Gestion des incidents': gate(2, 0.6), 'GLPI': gate(2, -0.4), 'Sensibilisation au phishing': gate(3, 0.2),
  },
  automation: {
    'Ansible': lane(1, 1), 'Docker': lane(2, 2), 'PowerShell': lane(3, 0), 'Bash': lane(1, 0), 'Python': lane(2, 0), 'Rundeck': lane(0, 1), 'n8n': { at: [GANTRY_X[1], W.line[1] + 9.6, LANES[2]], r: 7 }, 'Git': lane(2, 1), 'GitHub': lane(3, 2), 'GitHub Actions': lane(3, 1),
  },
  ai: {
    'OpenAI API': tool(0), 'Anthropic API': tool(5), 'OpenRouter': { at: [a[0] + 5.2, a[1] + 1.4, a[2]], r: 4 }, 'Modèles locaux': { at: [a[0] + 2.4, a[1] - 7.6, a[2] + 3], r: 4 },
    'Agents IA': heart, 'Claude Code': tool(1), 'Codex': tool(2), 'Hermes': heart, 'Pi Agent': tool(4), 'Orca': { at: [a[0] - 3.4, a[1] + 3.4, a[2] + 2], r: 5 },
    'Obsidian': page(1), 'Prompt engineering': { at: [a[0] + 1.4, a[1] + 2.6, a[2] + 2], r: 4 }, 'Mémoire persistante': page(0), 'Intégration de LLM': tool(1),
  },
  process: Object.fromEntries([3, 2, 1, 0].map((l, i) => [String(i), lane(l, 1, 2.6)])),
};
const table = new Map<string, Anchor>();
for (const [id, d] of Object.entries(domains)) d.groups.flatMap((x) => x.skills).forEach((k, i) => { const v = BY_NAME[id][k.name]; if (v) table.set(`${id}.${i}`, v); });
for (const [k, v] of Object.entries(BY_NAME.process)) table.set(`process.${k}`, v);
PLAQUES.forEach((p, i) => table.set(`certifications.${i}`, { at: p, r: 6 }));
export const anchorOf = (id: string) => table.get(id);
