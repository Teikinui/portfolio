const node = (id, kind, x, y, label, tip, options = {}) => ({ id, kind, x, y, label, tip, ...options });
const link = (a, b, verb, x, y, options = {}) => ({ a, b, verb, at: [x, y], ...options });

// Positions dans le cadre orthographique de référence (340 × 250).
export const projectScenes = {
  infra: {
    nodes: [
      node('visitor', 'desk', 41, 58, 'Visiteur', 'Le visiteur demande à accéder à une application.', { labelAt: [41, 15] }),
      node('zt', 'shield', 170, 58, 'Cloudflare|Zero Trust', 'Zero Trust vérifie la demande avant de laisser passer le visiteur.', { key: true, labelAt: [170, 105] }),
      node('nas', 'dockerNas', 291, 133, 'NAS · Docker', 'Le tunnel Cloudflare publie les applications Docker hébergées sur le NAS.', { labelAt: [291, 180] }),
      node('admin', 'desk', 41, 190, 'Admin', 'L’administration emprunte une voie distincte du trafic public.'),
      node('wireguard', 'key', 170, 191, 'WireGuard', 'WireGuard authentifie l’administrateur et lui donne accès au NAS.'),
    ],
    links: [
      link('visitor', 'zt', 'demande', 104, 43),
      link('zt', 'nas', 'publie', 236, 78),
      link('nas', 'visitor', 'répond', 159, 147, { via: [[176, 128], [85, 109]], tone: 'back' }),
      link('admin', 'wireguard', 'authentifie', 104, 174, { tone: 'admin' }),
      link('wireguard', 'nas', 'accède', 232, 198, { tone: 'admin' }),
    ],
    tracks: [['visitor', 'zt', 'nas', 'visitor'], ['admin', 'wireguard', 'nas']],
  },
  ansible: {
    nodes: [
      node('playbook', 'playbook', 68, 109, 'Playbook', 'Le playbook Ansible installe les quatre rôles dans l’ordre.', { key: true, labelAt: [68, 153] }),
      node('debian', 'debian', 202, 107, 'Debian', 'Chaque rôle installé allume sa LED et coche une tâche.', { size: 1.18, labelAt: [202, 164] }),
    ],
    links: [link('playbook', 'debian', 'installe', 132, 85)],
    notes: [{ id: 'roles', at: [286, 108], text: 'Paquets\nComptes\nMariaDB\nServices' }],
    tracks: [['playbook', 'debian']],
  },
  obsidian: {
    nodes: [
      node('notes', 'notes', 51, 56, 'Notes', 'Les notes alimentent le coffre de mémoire.'),
      node('vault', 'vault', 163, 144, 'Coffre Obsidian', 'Le coffre relie les notes en un réseau de souvenirs.', { key: true, labelAt: [163, 189] }),
      node('assistant', 'robot', 284, 56, 'Assistant IA', 'L’assistant retrouve les souvenirs utiles à l’échange suivant.', { labelAt: [284, 16] }),
    ],
    links: [link('notes', 'vault', 'mémorise', 94, 110), link('vault', 'assistant', 'rappelle', 245, 110)],
    tracks: [['notes', 'vault', 'assistant']],
  },
  jobboard: {
    nodes: [
      node('browser', 'browser', 52, 73, 'Navigateur', 'Le navigateur demande les offres et affiche les cartes reçues.', { labelAt: [52, 31] }),
      node('react', 'react', 168, 73, 'React', 'L’interface React transmet la demande à l’API.', { key: true }),
      node('api', 'api', 285, 73, 'API', 'L’API lit les offres dans la base.', { labelAt: [285, 36] }),
      node('db', 'db', 285, 188, 'Base', 'La base renvoie les données des offres.'),
    ],
    links: [
      link('browser', 'react', 'demande', 111, 56),
      link('react', 'api', 'transmet', 226, 56),
      link('api', 'db', 'lit', 304, 141),
      link('db', 'browser', 'affiche', 139, 173, { via: [[176, 184], [87, 148]], tone: 'back' }),
    ],
    tracks: [['browser', 'react', 'api', 'db', 'browser']],
  },
};
