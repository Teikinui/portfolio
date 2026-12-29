/**
 * TOUT LE CONTENU DU PORTFOLIO EST ICI.
 *
 * Modifier un texte, une date ou un lien ne demande pas de toucher à la scène 3D.
 * Le chiffre clé (3 000+) est dans headline.json : il pilote à la fois le texte et la
 * formation 3D. Après l'avoir changé, lancer `npm run data`.
 *
 * Règle : rien d'inventé. Chaque ligne vient d'un CV, du brief ou d'un dépôt public.
 * Une compétence sans expérience documentée n'a pas de champ `xp` : l'interface n'affiche alors que son usage.
 * Espaces : \u00a0 avant « : », \u202f dans les milliers.
 */
import headline from './headline.json';

const GOV = 'Gouvernement de la Polynésie française';
/** Le chiffre ne se coupe jamais en fin de ligne. */
const USERS = headline.users.replace(' ', '\u202f');
const EDT = 'Électricité de Tahiti';
const CSC = 'Chang Sang Consulting';

export const identity = {
  firstName: 'Teikinui',
  lastName: 'DECIAN',
  role: 'Futur architecte cloud',
  school: 'EPITECH Paris',
  degree: 'Master of Science Cloud',
  domains: ['Infrastructure', 'Cybersécurité', 'Automatisation', 'IA'],
  availability: 'À la recherche d’une alternance dès janvier 2027',
  where: 'Île-de-France',
};

export const contact = {
  email: 'teikinui.decian@gmail.com',
  linkedin: 'https://linkedin.com/in/teikinui-decian',
  github: 'https://github.com/Teikinui',
};

/** Le premier est le CV principal. Remplacer un PDF : garder le même nom dans public/cv. */
export const resumes = [
  { id: 'cloud', label: 'Architecture Cloud', file: 'CV_Teikinui_DECIAN_Alternance_Cloud.pdf' },
  { id: 'sysres', label: 'Administration Systèmes et Réseaux', file: 'CV_Teikinui_DECIAN_Alternance_Admin_Reseau.pdf' },
  { id: 'cyber', label: 'Cybersécurité', file: 'CV_Teikinui_DECIAN_Alternance_Cybersecurite.pdf' },
  { id: 'ia', label: 'Intelligence Artificielle', file: 'CV_Teikinui_DECIAN_Alternance_IA.pdf' },
] as const;

export const epitech = {
  title: 'EPITECH Paris',
  degree: 'Master of Science Cloud',
  since: 'Depuis septembre 2026',
  motto: 'Architecting the Invisible',
  ambition: 'Mon cap\u00a0: concevoir des infrastructures cloud fiables, sécurisées et automatisées.',
  intro:
    'Après près de deux ans en sécurité opérationnelle au Gouvernement de la Polynésie française, j’ai rejoint EPITECH Paris pour passer de l’exploitation des systèmes à leur architecture.',
  award: {
    lines: ['Prix de la', 'meilleure', 'présentation'],
    org: 'EPITECH',
    text: 'Projet Job Board, réalisé en équipe\u00a0: une plateforme de recherche d’alternance conçue, développée et défendue devant un jury.',
  },
};

export type Skill = {
  name: string;
  /** à quoi sert la technologie */
  use: string;
  /** où je l'ai pratiquée */
  xp?: string;
  /** une réalisation concrète */
  done?: string;
};
export type SkillGroup = { label?: string; skills: Skill[] };
export type Domain = { id: string; title: string[]; phrase: string; groups: SkillGroup[] };

export const domains: Record<'cloud' | 'systems' | 'security' | 'automation' | 'ai', Domain> = {
  cloud: {
    id: 'cloud',
    title: ['Cloud', 'Architecture'],
    phrase: 'Des environnements séparés, reliés par des accès contrôlés.',
    groups: [{ skills: [
      { name: 'AWS', use: 'Calcul, réseau, stockage et identités à la demande, répartis sur plusieurs zones de disponibilité.', xp: 'Fondamentaux acquis avec AWS Educate.' },
      { name: 'AWS Educate', use: 'Les parcours d’apprentissage d’Amazon Web Services.', xp: 'Deux modules suivis\u00a0: Cloud Computing 101 et Getting Started with Networking.' },
      { name: 'Cloudflare Zero Trust', use: 'Vérifie l’identité et le contexte avant chaque accès à une application.', xp: GOV, done: 'Participation à la migration d’applications locales, pour plus de 3\u202f000 utilisateurs.' },
      { name: 'Cloudflare Tunnel', use: 'Publie un service local par une connexion sortante, sans ouvrir de port pour lui.', xp: 'Home Lab', done: 'Mes services Docker, hébergés sur NAS, publiés derrière un contrôle d’accès.' },
      { name: 'Microsoft Entra ID', use: 'L’annuaire cloud\u00a0: comptes, groupes et authentification d’une organisation.' },
      { name: 'Microsoft Intune', use: 'Gère un parc de postes à distance\u00a0: applications, configuration, conformité.', xp: GOV, done: 'Scripts PowerShell pour installer des applications sur le parc.' },
      { name: 'Gestion des identités et des accès', use: 'Décider qui accède à quoi, et le vérifier à chaque demande.', xp: GOV, done: 'Gestion des accès aux applications publiées avec Cloudflare Zero Trust.' },
    ] }],
  },
  systems: {
    id: 'systems',
    title: ['Systems &', 'Networking'],
    phrase: 'Sous le cloud, il y a toujours des machines. J’ai commencé par elles.',
    groups: [
      { label: 'Systèmes', skills: [
        { name: 'Linux', use: 'Le système de la plupart des serveurs\u00a0: services, droits, journaux, scripts.', xp: `${EDT}, Bootcamp Sysadmin et Home Lab.` },
        { name: 'Debian', use: 'Une distribution serveur stable et prévisible.', xp: 'Bootcamp Sysadmin', done: 'Serveurs configurés entièrement avec Ansible.' },
        { name: 'Ubuntu', use: 'Une distribution Linux pour les serveurs comme pour les postes de travail.' },
        { name: 'Red Hat', use: 'Linux d’entreprise, maintenu sur de longs cycles.', xp: EDT, done: 'Installation de Rundeck.' },
        { name: 'Windows', use: 'Les postes et les serveurs de la plupart des entreprises.', xp: `Support N1/N2 chez ${CSC}, déploiement d’applications au Gouvernement.` },
      ] },
      { label: 'Virtualisation et conteneurs', skills: [
        { name: 'VMware', use: 'Fait tourner plusieurs serveurs virtuels sur une même machine.', xp: CSC, done: 'Préparation d’un serveur de virtualisation.' },
        { name: 'Proxmox', use: 'Virtualisation open source\u00a0: machines virtuelles et conteneurs système.' },
        { name: 'Hyper-V', use: 'L’hyperviseur intégré à Windows Server.' },
        { name: 'Docker', use: 'Isole chaque service dans un conteneur reproductible.', xp: 'Home Lab', done: 'Plusieurs services hébergés sur un NAS.' },
        { name: 'Arcane', use: 'Une interface web pour administrer des conteneurs Docker.' },
      ] },
      { label: 'Réseau', skills: [
        { name: 'Cisco', use: 'Commutateurs et routeurs d’entreprise.', xp: CSC, done: 'Préparation d’un switch pour une infrastructure client.' },
        { name: 'Routage IP', use: 'Choisit le chemin d’un paquet entre deux réseaux.', xp: 'BTS SIO option SISR' },
        { name: 'DNS', use: 'Traduit un nom en adresse\u00a0: tout service en dépend.', xp: 'BTS SIO option SISR' },
        { name: 'DHCP', use: 'Distribue adresses et réglages réseau aux machines.', xp: 'BTS SIO option SISR' },
      ] },
      { label: 'Données', skills: [
        { name: 'MariaDB', use: 'Une base de données relationnelle open source.', xp: 'Bootcamp Sysadmin', done: 'Base préparée par un rôle Ansible.' },
        { name: 'Synology', use: 'Un NAS\u00a0: stockage partagé, sauvegarde et services.', xp: CSC, done: 'Préparé avec un serveur VMware et un switch Cisco.' },
        { name: 'TrueNAS', use: 'Un système de stockage open source fondé sur ZFS.' },
      ] },
    ],
  },
  security: {
    id: 'security',
    title: ['Cybersecurity'],
    phrase: 'Chaque demande prouve qui elle est. Sinon, elle s’arrête là.',
    groups: [
      { label: 'Contrôler l’accès', skills: [
        { name: 'Cloudflare Zero Trust', use: 'Aucun accès par défaut\u00a0: chaque demande est vérifiée avant d’atteindre l’application.', xp: GOV, done: 'Migration d’applications locales et gestion des accès.' },
        { name: 'Microsoft Entra ID', use: 'L’identité vérifiée sur laquelle s’appuient les règles d’accès.' },
        { name: 'FortiGate', use: 'Un pare-feu d’entreprise\u00a0: filtrage, inspection, VPN.' },
        { name: 'OPNsense', use: 'Un pare-feu et routeur open source.' },
        { name: 'WireGuard', use: 'Un tunnel VPN moderne, léger et chiffré.', xp: 'Home Lab', done: 'Accès distant pour administrer mes services.' },
      ] },
      { label: 'Détecter et réagir', skills: [
        { name: 'EDR HarfangLab', use: 'Surveille les postes et signale les comportements suspects.', xp: GOV, done: 'Analyse des alertes.' },
        { name: 'Analyse des journaux SOC', use: 'Relier des traces éparses pour comprendre ce qui s’est passé.', xp: GOV },
        { name: 'Gestion des incidents', use: 'Qualifier, contenir, corriger, garder une trace.', xp: `${GOV} et ${CSC}` },
        { name: 'GLPI', use: 'Centralise les tickets et l’inventaire du parc.', xp: `Tickets de sécurité au Gouvernement, incidents N1/N2 chez ${CSC}.` },
        { name: 'Sensibilisation au phishing', use: 'Apprendre aux utilisateurs à reconnaître un message piégé.', xp: GOV, done: 'Campagnes de sensibilisation.' },
      ] },
    ],
  },
  automation: {
    id: 'automation',
    title: ['Infrastructure', '& Automation'],
    phrase: 'Décrire une fois. Appliquer partout, à l’identique.',
    groups: [{ skills: [
      { name: 'Ansible', use: 'Décrit l’état voulu d’un serveur et l’applique à tous.', xp: 'Bootcamp Sysadmin', done: 'Un playbook découpé en rôles\u00a0: paquets, services, comptes Linux, MariaDB.' },
      { name: 'Docker', use: 'Livre un service avec tout ce dont il a besoin.', xp: 'Home Lab et Job Board', done: 'Services sur NAS, base de données de Job Board.' },
      { name: 'PowerShell', use: 'Automatise Windows et les services Microsoft.', xp: GOV, done: 'Scripts d’installation d’applications, déployés avec Intune.' },
      { name: 'Bash', use: 'Enchaîne les commandes d’administration Linux.' },
      { name: 'Python', use: 'Scripts, outils et appels d’API.' },
      { name: 'Rundeck', use: 'Lance des tâches d’administration à la demande et garde leur historique.', xp: EDT, done: 'Installation sur Red Hat et adaptation de scripts.' },
      { name: 'n8n', use: 'Relie des services entre eux par des enchaînements visuels.' },
      { name: 'Git', use: 'Garde l’historique du code et permet d’y travailler à plusieurs.', xp: 'Job Board, en équipe à EPITECH.' },
      { name: 'GitHub', use: 'Héberge le code, sa documentation et les échanges autour.', xp: 'Job Board', done: 'Un dépôt public, partagé avec l’équipe.' },
    ] }],
  },
  ai: {
    id: 'ai',
    title: ['Artificial', 'Intelligence'],
    phrase: 'Un prolongement de l’infrastructure\u00a0: l’IA m’aide à la construire, pas à la remplacer.',
    groups: [
      { label: 'Modèles', skills: [
        { name: 'OpenAI API', use: 'Appeler les modèles d’OpenAI depuis un programme.' },
        { name: 'Anthropic API', use: 'Appeler les modèles Claude depuis un programme.' },
        { name: 'OpenRouter', use: 'Une seule API pour plusieurs fournisseurs de modèles.', xp: 'Persistent AI Memory', done: 'Les modèles de l’agent Hermes passent par OpenRouter.' },
        { name: 'Modèles locaux', use: 'Faire tourner un modèle sur sa propre machine\u00a0: les données n’en sortent pas.', xp: 'Projets personnels' },
      ] },
      { label: 'Agents', skills: [
        { name: 'Agents IA', use: 'Un modèle qui observe, choisit un outil, agit et recommence.', xp: 'Prototypage et débogage de mes projets personnels.' },
        { name: 'Claude Code', use: 'L’agent de code d’Anthropic, dans le terminal.', xp: 'Projets personnels' },
        { name: 'Codex', use: 'L’agent de code d’OpenAI.', xp: 'Projets personnels' },
        { name: 'Hermes', use: 'Un agent open source, extensible par des outils.', xp: 'Persistent AI Memory', done: 'Il écrit et relit ses propres notes.' },
        { name: 'Pi Agent', use: 'Un agent de code minimaliste, à compléter soi-même.', xp: 'Projets personnels' },
        { name: 'Orca', use: 'Fait travailler plusieurs agents de code en parallèle.', xp: 'Projets personnels' },
      ] },
      { label: 'Méthodes', skills: [
        { name: 'Obsidian', use: 'Un coffre de notes en Markdown, reliées entre elles.', xp: 'Persistent AI Memory', done: 'La mémoire de l’agent, lisible par un humain.' },
        { name: 'Prompt engineering', use: 'Cadrer une demande\u00a0: contexte, contraintes, format attendu.', xp: 'Projets personnels' },
        { name: 'Mémoire persistante', use: 'Garder le contexte d’une session à l’autre.', xp: 'Persistent AI Memory' },
        { name: 'Intégration de LLM', use: 'Brancher un modèle sur un service existant.', xp: 'Projets personnels' },
      ] },
    ],
  },
};

export const figure = {
  value: USERS,
  label: 'utilisateurs concernés',
  tool: 'Cloudflare Zero Trust',
  org: GOV,
  text: `Participation à la migration d’applications locales vers Cloudflare Zero Trust et gestion des accès pour plus de ${USERS.replace('+', '')} utilisateurs.`,
};

export const processes = {
  title: 'Quatre processus, une même ligne',
  text: 'Chaque ligne suit un processus que j’ai réellement mis en place.',
  /** Affiché seulement quand la scène est à l’écran */
  hint: 'Les trois portiques sont ses trois étapes.',
  items: [
    { name: 'Applications sur le parc', with: 'PowerShell et Intune', where: GOV, steps: ['Script', 'Paquet Intune', 'Poste équipé'] },
    { name: 'Serveurs Debian', with: 'Ansible', where: 'Bootcamp Sysadmin', steps: ['Playbook', 'Rôles', 'Serveur configuré'] },
    { name: 'Services et base de données', with: 'Ansible et MariaDB', where: 'Bootcamp Sysadmin', steps: ['Paquets', 'Services', 'Base prête'] },
    { name: 'Tâches d’administration', with: 'Rundeck sur Red Hat', where: EDT, steps: ['Script adapté', 'Tâche Rundeck', 'Exécution'] },
  ],
};

export type CaseStudy = {
  id: 'homelab' | 'ansible' | 'jobboard' | 'memoire';
  title: string;
  kind: string;
  lead: string;
  /** Mode d’emploi de la scène, absent de la version texte */
  hint?: string;
  tech: string[];
  award?: string;
  repo?: { label: string; url: string };
  study: { label: string; text: string }[];
};
export const projects: CaseStudy[] = [
  {
    id: 'homelab',
    title: 'Home Lab',
    kind: 'Projet personnel',
    lead: 'Mes services tournent chez moi, sur un NAS. Suivez une demande, d’Internet jusqu’au conteneur.',
    tech: ['Docker', 'NAS', 'Cloudflare Zero Trust', 'Cloudflare Tunnel', 'WireGuard'],
    study: [
      { label: 'Problématique', text: 'Rendre des services auto-hébergés accessibles partout, sans exposer le réseau de la maison.' },
      { label: 'Architecture', text: 'Internet, Cloudflare Zero Trust, un tunnel sortant, le NAS, puis un conteneur Docker par service. L’administration à distance emprunte un second chemin, avec WireGuard.' },
      { label: 'Ma contribution', text: 'Installation des services Docker sur le NAS, publication avec Cloudflare Zero Trust, accès distant avec WireGuard, administration des conteneurs.' },
      { label: 'Décisions techniques', text: 'Un tunnel sortant plutôt qu’une redirection de port pour publier un service. L’identité vérifiée avant l’application, pas dans l’application. Un chemin pour l’usage, un autre pour l’administration.' },
      { label: 'Résultat', text: 'Des services publiés derrière un contrôle d’accès et administrables à distance. Ce schéma est pédagogique\u00a0: il ne contient aucune adresse, aucun domaine ni aucune configuration réelle.' },
    ],
  },
  {
    id: 'ansible',
    title: 'Infrastructure as Code',
    kind: 'Bootcamp Sysadmin',
    lead: 'Quatre serveurs Debian vierges, un seul playbook. À la fin, ils sont identiques.',
    tech: ['Ansible', 'Debian', 'MariaDB', 'Linux'],
    study: [
      { label: 'Problématique', text: 'Configurer des serveurs à la main, c’est répéter les mêmes gestes et finir avec des machines toutes un peu différentes.' },
      { label: 'Architecture', text: 'Un playbook Ansible et ses rôles, appliqués aux serveurs Debian\u00a0: paquets, services, comptes Linux, MariaDB.' },
      { label: 'Ma contribution', text: 'Écriture du playbook et des rôles pendant le Bootcamp Sysadmin.' },
      { label: 'Décisions techniques', text: 'Un rôle par responsabilité\u00a0: chacun se relit, se teste et se relance seul.' },
      { label: 'Résultat', text: 'La configuration complète d’un serveur tient dans des fichiers relisibles et versionnables, y compris la préparation de la base MariaDB.' },
    ],
  },
  {
    id: 'jobboard',
    title: 'Job Board',
    kind: 'Projet d’équipe, EPITECH',
    lead: 'Une plateforme de recherche d’alternance\u00a0: annonces, comptes et espace d’administration.',
    tech: ['React', 'JavaScript', 'Git', 'FastAPI', 'MySQL', 'Docker Compose'],
    award: 'Prix de la meilleure présentation, EPITECH',
    repo: { label: 'Voir le dépôt sur GitHub', url: 'https://github.com/Teikinui/projet-jobboard' },
    study: [
      { label: 'Problématique', text: 'Réunir dans une même application des annonces d’alternance, les comptes qui y répondent et leur administration.' },
      { label: 'Architecture', text: 'Une interface React servie par Vite, une API FastAPI, une base MySQL lancée avec Docker Compose. Connexion par jeton, rôles vérifiés côté serveur.' },
      { label: 'Ma contribution', text: 'Côté interface\u00a0: la base de l’application, l’en-tête, la connexion, la création de compte, la liste des annonces, l’espace d’administration et l’adaptation mobile. Côté projet\u00a0: documentation, Docker Compose et données de démonstration.' },
      { label: 'Décisions techniques', text: 'Les droits sont contrôlés par l’API, jamais seulement par l’interface. Les annonces sont paginées. L’environnement se relance avec le dépôt.' },
      { label: 'Résultat', text: 'Une application complète, présentée à l’oral en équipe, et le prix de la meilleure présentation à EPITECH. Le code est public.' },
    ],
  },
  {
    id: 'memoire',
    title: 'Persistent AI Memory',
    kind: 'Projet personnel',
    lead: 'Un agent qui se souvient d’une session à l’autre.',
    hint: 'Choisissez une session\u00a0: voici les notes qu’elle relit.',
    tech: ['Hermes', 'Obsidian', 'OpenRouter'],
    study: [
      { label: 'Problématique', text: 'Un agent de code oublie tout à la fin d’une session. Il faut lui réexpliquer le projet à chaque fois.' },
      { label: 'Architecture', text: 'L’agent Hermes écrit des notes dans un coffre Obsidian et les relie entre elles. À la session suivante, il retrouve celles qui comptent. Les modèles passent par OpenRouter.' },
      { label: 'Ma contribution', text: 'Projet personnel\u00a0: liaison entre l’agent, le coffre de notes et les modèles.' },
      { label: 'Décisions techniques', text: 'Des fichiers Markdown plutôt qu’une base opaque\u00a0: je peux lire, corriger et déplacer la mémoire de l’agent.' },
      { label: 'Résultat', text: 'Le contexte d’un projet survit d’une session à l’autre, dans des fichiers lisibles par un humain.' },
    ],
  },
];

/** Le trajet d'une demande dans le Home Lab. Schéma volontairement anonymisé. */
export const homelabSteps = [
  { name: 'Internet', text: 'Une demande arrive, depuis n’importe quel réseau.' },
  { name: 'Cloudflare Zero Trust', text: 'L’identité est vérifiée d’abord. Sans elle, la demande s’arrête ici.' },
  { name: 'Tunnel sécurisé', text: 'C’est le NAS qui appelle Cloudflare, jamais l’inverse. Aucun port n’est ouvert pour publier un service.' },
  { name: 'NAS', text: 'Le tunnel débouche sur le NAS, qui héberge les services et leurs données.' },
  { name: 'Conteneurs Docker', text: 'Chaque service vit dans son conteneur. Je le remplace sans toucher aux autres.' },
  { name: 'Accès distant', text: 'Pour administrer, un second chemin\u00a0: WireGuard, chiffré et réservé.' },
];
export const memorySessions = [
  { name: 'Première session', text: 'L’agent découvre le projet et écrit ses premières notes.' },
  { name: 'Le lendemain', text: 'Il relit les décisions déjà prises avant de continuer.' },
  { name: 'Un mois plus tard', text: 'Il retrouve une note oubliée grâce à ses liens.' },
];
export const ansibleSteps = ['Paquets', 'Services', 'Comptes Linux', 'MariaDB'];

export const journey = [
  { id: 'bts', date: '2022\u202f—\u202f2024', title: 'Tahiti', place: 'BTS SIO option SISR, La Mennais', items: ['Tout commence ici\u00a0: les systèmes, les réseaux, et l’envie de comprendre ce qui les tient debout.'] },
  { id: 'edt', date: '2023', title: 'Électricité de Tahiti', place: 'Technicien administrateur réseau', items: ['Rundeck installé sur Red Hat', 'Scripts d’automatisation adaptés', 'Administration système'] },
  { id: 'csc', date: '2024', title: 'Chang Sang Consulting', place: 'Technicien support N1/N2', items: ['Incidents et tickets GLPI', 'Installations et dépannages sur site', 'Serveur VMware, NAS Synology et switch Cisco'] },
  { id: 'gouv', date: '2024\u202f—\u202f2026', title: 'Gouvernement de la Polynésie française', place: 'Technicien en sécurité opérationnelle', items: ['Migration vers Cloudflare Zero Trust', 'Gestion des accès', 'PowerShell et Intune', 'Alertes EDR et journaux', 'Gestion des incidents', 'Campagnes de phishing'] },
  { id: 'paris', date: '2026\u202f—\u202f2029', title: 'EPITECH Paris', place: 'Master of Science Cloud', items: ['Fin prévisionnelle\u00a0: 2029.', 'Le cap\u00a0: architecte cloud.'] },
];

export const certifications = {
  title: 'Certifications et formations',
  items: [
    { name: 'Fondamentaux du cloud', org: 'AWS Educate' },
    { name: 'Réseaux', org: 'AWS Educate' },
    { name: 'SecNumacadémie', org: 'ANSSI' },
    { name: 'SENS CYBER', org: 'Cybermalveillance' },
    { name: 'PIX', org: 'Compétences numériques' },
  ],
  languages: [
    { name: 'Français', level: 'Langue maternelle' },
    { name: 'Anglais', level: 'B2' },
  ],
};

/** Attributions demandées par les licences des données (menu) */
export const credits = { text: 'Relief de Tahiti\u00a0: Terrain Tiles. Plan de Paris\u00a0: ©\u00a0contributeurs', label: 'OpenStreetMap', url: 'https://www.openstreetmap.org/copyright' };

export const closing = {
  lines: ['Construisons', 'la suite.'],
  goal: 'Recherche d’alternance dès janvier 2027',
  facts: [
    { label: 'Durée recherchée', value: '2 à 3 ans' },
    { label: 'Rythme', value: '4 semaines en entreprise, 2\u00a0semaines à l’école' },
    { label: 'Localisation', value: 'Île-de-France' },
  ],
};

export const seo = {
  title: 'Teikinui DECIAN, futur architecte cloud | EPITECH Paris',
  description:
    'Portfolio de Teikinui DECIAN, étudiant en Master of Science Cloud à EPITECH Paris. Infrastructure, cybersécurité, automatisation et IA. Recherche une alternance dès janvier 2027, en Île-de-France.',
};
