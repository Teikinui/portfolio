const labels = {
  'P-01': 'Topologie : services Docker hébergés sur NAS, applications publiées par Cloudflare Zero Trust et accès distant par WireGuard.',
  'P-02': 'Orchestration : un playbook Ansible configure un serveur Debian, ses paquets, services, comptes Linux et MariaDB.',
  'P-04': 'Objectif de CI en cours : push GitHub, build, tests et lint des versions C et TypeScript ; miroir envisagé uniquement après validation complète.',
  'P-05': 'Stockage personnel : NAS, services auto-hébergés dans Docker et accès distant chiffré par WireGuard.',
  'P-06': 'Mémoire persistante : notes Obsidian reliées au contexte d’un assistant IA entre les échanges.',
}

function Frame({ id, children }) {
  return <svg className={`project-diagram diagram-${id}`} viewBox="0 0 700 420" role="img" aria-label={labels[id]} xmlns="http://www.w3.org/2000/svg">
    <defs><marker id={`arrow-${id}`} markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto" markerUnits="strokeWidth"><path d="M1 1L8 5L1 9" fill="none" stroke="currentColor" strokeWidth="1.7" /></marker></defs>
    {children}
  </svg>
}

function Icon({ kind, x, y }) {
  const paths = {
    cloud: <><path d="M-23 13h47a14 14 0 0 0 1-28 22 22 0 0 0-42-5 17 17 0 0 0-6 33Z" /></>,
    server: <><rect x="-24" y="-23" width="48" height="46" rx="4" /><path d="M-24-5h48M-13-14h7M-13 5h7" /><circle cx="13" cy="-14" r="2" /><circle cx="13" cy="5" r="2" /></>,
    shield: <><path d="M0-27 22-18v17c0 16-9 24-22 31C-13 23-22 15-22-1v-17Z" /><path d="m-10 0 7 7 15-16" /></>,
    box: <><path d="m0-24 23 12v25L0 26-23 13v-25Z M-23-12 0 1l23-13M0 1v25" /></>,
    terminal: <><rect x="-26" y="-19" width="52" height="38" rx="4" /><path d="m-14-6 9 8-9 8M0 10h13" /></>,
    database: <><ellipse cx="0" cy="-20" rx="23" ry="9" /><path d="M-23-20v39c0 5 10 9 23 9s23-4 23-9v-39M-23-1c0 5 10 9 23 9s23-4 23-9" /></>,
    search: <><circle cx="-5" cy="-6" r="17" /><path d="m8 7 18 18" /></>,
    file: <><path d="M-19-26h25l14 14v38h-39Z M6-26v14h14M-9 0H9M-9 10H9" /></>,
    github: <><circle cx="0" cy="0" r="25" /><path d="M-14 14V2l14-9 14 9v12M0-7v21" /></>,
    check: <><circle cx="0" cy="0" r="25" /><path d="m-13 0 9 9 18-20" /></>,
    notes: <><path d="M-20-26h28l12 12v40h-40Z M8-26v12h12M-11-3H9M-11 7H9M-11 17H2" /></>,
    brain: <><path d="M0-21c-13-17-31-3-24 12-10 9-3 25 10 25 4 14 14 14 14 5 0 9 10 9 14-5 13 0 20-16 10-25 7-15-11-29-24-12ZM0-21v42M-14-7c9 0 14 6 14 13M14-7C5-7 0-1 0 6" /></>,
  }
  return <g className="diagram-icon" transform={`translate(${x} ${y})`} fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">{paths[kind]}</g>
}

function Text({ x, y, children, small = false, anchor = 'start' }) { return <text x={x} y={y} textAnchor={anchor} className={small ? 'diagram-small' : 'diagram-text'}>{children}</text> }
function Line({ id, d, dashed = false }) { return <path className={`diagram-wire${dashed ? ' diagram-dashed' : ''}`} d={d} fill="none" markerEnd={`url(#arrow-${id})`} /> }

export default function ProjectIllustration({ project }) {
  const id = project.id
  if (id === 'P-01') return <Frame id={id}>
    <Text x={36} y={50} small>TOPOLOGIE D’ACCÈS</Text><path className="diagram-rule" d="M36 67H664" />
    <circle className="diagram-disc" cx={165} cy={210} r={82} /><Icon kind="server" x={165} y={192} /><Text x={165} y={330} anchor="middle">NAS · Docker</Text>
    <circle className="diagram-disc" cx={517} cy={145} r={64} /><Icon kind="cloud" x={517} y={136} /><Text x={517} y={230} anchor="middle">Cloudflare</Text>
    <circle className="diagram-disc" cx={517} cy={315} r={64} /><Icon kind="shield" x={517} y={306} /><Text x={517} y={402} anchor="middle">WireGuard</Text>
    <Line id={id} d="M248 188H356V145H450" /><Line id={id} d="M248 235H356V315H449" /><Text x={265} y={108} small>PUBLICATION</Text><Text x={245} y={365} small>ACCÈS DISTANT</Text>
  </Frame>
  if (id === 'P-02') return <Frame id={id}>
    <Text x={36} y={50} small>CONFIGURATION REPRODUCTIBLE</Text><path className="diagram-rule" d="M36 67H664" />
    <Icon kind="terminal" x={126} y={178} /><Text x={126} y={245} anchor="middle">Ansible</Text><Text x={126} y={274} small anchor="middle">PLAYBOOK</Text>
    <Line id={id} d="M207 177H310" /><rect className="diagram-main" x={316} y={110} width={330} height={254} rx={10} /><Icon kind="server" x={374} y={163} /><Text x={423} y={172}>Serveur Debian</Text><path className="diagram-rule" d="M340 205H622" /><Text x={352} y={251}>Paquets · services</Text><Text x={352} y={295}>Comptes Linux</Text><Text x={352} y={334}>MariaDB</Text><path className="diagram-rule" d="M340 266H622" />
  </Frame>
  if (id === 'P-03') return <div className="jobboard-capture"><span className="capture-label">Interface réelle · données de démonstration</span><picture><source media="(max-width: 650px)" srcSet="/assets/taniere-jobboard-mobile.png" /><img src="/assets/taniere-jobboard-desktop.png" alt="Capture réelle de l’interface Tanière Jobboard exécutée localement avec les annonces de démonstration du dépôt : recherche, filtres et offre Développeur Full-Stack." loading="lazy" /></picture></div>
  if (id === 'P-04') return <Frame id={id}>
    <Text x={36} y={50} small>CHOCOLATINE · OBJECTIF EN COURS</Text><path className="diagram-rule" d="M36 67H664" />
    <Icon kind="github" x={96} y={162} /><Text x={96} y={224} anchor="middle">Push</Text><Line id={id} d="M134 164H220" /><rect className="diagram-main" x={229} y={101} width={241} height={215} rx={10} /><Icon kind="terminal" x={270} y={155} /><Text x={309} y={164}>CI GitHub</Text><path className="diagram-rule" d="M251 190H449" /><Text x={251} y={226}>C & TypeScript</Text><Text x={251} y={267}>Build · tests · lint</Text>
    <Line id={id} d="M477 164H555" dashed /><Icon kind="database" x={609} y={162} /><Text x={609} y={226} anchor="middle">Miroir</Text><Text x={609} y={255} small anchor="middle">ENVISAGÉ</Text><Text x={348} y={358} small anchor="middle">Seulement après validation complète</Text>
  </Frame>
  if (id === 'P-05') return <Frame id={id}>
    <Text x={36} y={50} small>STOCKAGE & ACCÈS CHIFFRÉ</Text><path className="diagram-rule" d="M36 67H664" />
    <rect className="diagram-main" x={53} y={110} width={255} height={258} rx={10} /><Icon kind="database" x={115} y={174} /><Text x={150} y={181}>NAS personnel</Text><path className="diagram-rule" d="M76 217H284" /><Icon kind="box" x={109} y={272} /><Text x={152} y={282}>Docker</Text><Text x={76} y={336} small>SERVICES DOCKER</Text>
    <Line id={id} d="M316 238H421" /><path className="diagram-vpn" d="M448 116h171v238H448Z" /><Icon kind="shield" x={532} y={194} /><Text x={532} y={260} anchor="middle">WireGuard</Text><Text x={532} y={301} small anchor="middle">ACCÈS DISTANT</Text>
  </Frame>
  return <Frame id={id}>
    <Text x={36} y={50} small>NOTES → CONTEXTE → ASSISTANT</Text><path className="diagram-rule" d="M36 67H664" />
    <g transform="rotate(-8 144 202)"><path className="diagram-page" d="M67 112h184v216H67Z" /><Icon kind="notes" x={116} y={167} /><Text x={99} y={238}>Notes</Text><Text x={99} y={273} small>OBSIDIAN</Text></g>
    <Line id={id} d="M251 214H331" /><circle className="diagram-memory" cx={397} cy={213} r={67} /><Icon kind="brain" x={397} y={187} /><text x="397" y="247" textAnchor="middle" className="diagram-text diagram-P-06-label">Mémoire</text><Line id={id} d="M466 213H521" /><rect className="diagram-main" x={532} y={133} width={128} height={161} rx={10} /><Icon kind="terminal" x={596} y={190} /><text x="596" y="246" textAnchor="middle" className="diagram-text diagram-P-06-label">Assistant</text><Text x={596} y={275} small anchor="middle">IA</Text>
  </Frame>
}
