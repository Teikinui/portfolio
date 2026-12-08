import { portfolio } from '../content/portfolio'

const paths = {
  cloud: <><path d="M5 17h13a4 4 0 0 0 .4-8A6 6 0 0 0 7 9a4 4 0 0 0-2 8Z"/><path d="M9 13h6m-3-3v6"/></>,
  containers: <><rect x="3" y="7" width="7" height="7" rx="1"/><rect x="14" y="7" width="7" height="7" rx="1"/><path d="M6.5 14v4h11v-4M12 3v18"/></>,
  network: <><rect x="9" y="2.5" width="6" height="5" rx="1"/><rect x="2" y="16.5" width="6" height="5" rx="1"/><rect x="16" y="16.5" width="6" height="5" rx="1"/><path d="M12 7.5v5M5 16.5v-4h14v4"/></>,
  security: <><path d="m12 2 8 3v6c0 5-3.3 8.6-8 11-4.7-2.4-8-6-8-11V5l8-3Z"/><path d="m9 12 2 2 4-4"/></>,
  automation: <><path d="M4 7h8m-8 10h8m3-10h5m-5 10h5"/><circle cx="14" cy="7" r="2"/><circle cx="14" cy="17" r="2"/></>,
}

export default function Skills() {
  return <section id="skills" className="skills section-wrap" aria-labelledby="skills-title">
    <div className="section-heading"><h2 id="skills-title">Compétences</h2><p>Des outils concrets, du système jusqu’à l’accès.</p></div>
    <div className="skills-layout">
      <div className="skills-intro"><p>Infrastructure, accès, automatisation.</p><span>Des domaines que je relie dans mes projets, sans jauge ni niveau de maîtrise inventé.</span></div>
      <div className="skills-groups">{portfolio.capabilities.map(({ id, title, detail, pipeline, note }) => <article className={`skill-group skill-group--${id}`} key={id}>
        <div className="skill-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{paths[id]}</svg></div>
        <div className="skill-copy"><h3>{title}</h3><p>{detail}</p>{pipeline && <div className="skill-pipeline"><h4>Intégration continue / CI/CD</h4><p>{pipeline}</p>{note && <p className="skill-note">{note}</p>}</div>}</div>
      </article>)}</div>
    </div>
  </section>
}
