import { portfolio } from './content/portfolio'
import './App.css'

function Panel({ label, children, className = '' }) {
  return <section className={`panel ${className}`}><div className="panel-label">{label}</div>{children}</section>
}

function App() {
  return (
    <main>
      <nav className="topbar" aria-label="Navigation principale">
        <a className="brand" href="#top">TD<span>/cloud</span></a>
        <div className="nav-links"><a href="#experience">Parcours</a><a href="#projects">Projets</a><a href="#contact">Contact</a></div>
        <a className="status-chip" href={portfolio.links.email}><i /> Disponible</a>
      </nav>

      <div id="top" className="shell-grid">
        <div className="hero-copy">
          <p className="eyebrow"><span>SYS://PROFILE</span> · 01.01</p>
          <h1>{portfolio.headline}</h1>
          <p className="hero-intro">{portfolio.intro}</p>
          <div className="hero-actions"><a className="button primary" href={portfolio.links.email}>Me contacter <span>↗</span></a><a className="text-link" href="#projects">Voir les systèmes ↓</a></div>
        </div>
        <aside className="profile-panel" aria-label="Profil de Teikinui Decian">
          <div className="panel-top"><span>PROFILE_CARD</span><span>ONLINE</span></div>
          <div className="portrait" role="img" aria-label="Portrait de Teikinui Decian à ajouter"><span>TD</span><small>PHOTO / À AJOUTER</small></div>
          <div className="profile-name"><strong>{portfolio.name}</strong><span>{portfolio.role}</span></div>
          <div className="profile-meta"><span>LOC</span><b>{portfolio.location}</b><span>AVAILABILITY</span><b>{portfolio.availability}</b></div>
        </aside>
      </div>

      <div className="signal-line"><span>NETWORK_STATUS</span><i /><b>All systems nominal</b><span>LATENCY 24ms</span><span>REGION FR-IDF</span></div>

      <section className="section" aria-labelledby="capabilities-title"><div className="section-heading"><p className="eyebrow">02 / CAPABILITIES</p><h2 id="capabilities-title">Une infrastructure pensée de bout en bout.</h2></div><div className="capability-grid">{portfolio.capabilities.map(([id, title, detail]) => <article className="capability" key={id}><span>{id}</span><h3>{title}</h3><p>{detail}</p></article>)}</div></section>

      <section className="section experience" id="experience" aria-labelledby="experience-title"><div className="section-heading"><p className="eyebrow">03 / EXPERIENCE_LOG</p><h2 id="experience-title">Du support opérationnel à la conception cloud.</h2></div><div className="timeline">{portfolio.experience.map((item) => <article className="timeline-item" key={item.company}><span className="period">{item.period}</span><div><h3>{item.role}</h3><p className="company">{item.company}</p><p>{item.detail}</p></div></article>)}</div></section>

      <section className="section projects" id="projects" aria-labelledby="projects-title"><div className="section-heading project-heading"><div><p className="eyebrow">04 / DEPLOYED_SYSTEMS</p><h2 id="projects-title">Projets construits, testés, documentés.</h2></div><span className="count">06 PROJECTS</span></div><div className="project-grid">{portfolio.projects.map((project) => <article className="project-card" key={project.id}><div className="project-card-top"><span>{project.id}</span><span>{project.kind}</span></div><div className="project-visual"><div className="node n1" /><div className="node n2" /><div className="node n3" /><div className="wire w1" /><div className="wire w2" /></div><h3>{project.title}</h3><p>{project.description}</p><div className="stack">{project.stack.map((item) => <span key={item}>{item}</span>)}</div></article>)}</div></section>

      <section className="section proof" aria-labelledby="proof-title"><div className="section-heading"><p className="eyebrow">05 / PROOF_OF_WORK</p><h2 id="proof-title">Formation continue. Fondations solides.</h2></div><div className="proof-grid"><div className="education">{portfolio.education.map(([period, school, degree]) => <div className="education-row" key={school}><span>{period}</span><div><strong>{school}</strong><p>{degree}</p></div></div>)}</div><div className="certs"><p className="mini-label">CERTIFICATIONS & FORMATIONS</p><div>{portfolio.certifications.map((cert) => <span key={cert}>{cert}</span>)}</div></div></div></section>

      <footer className="footer" id="contact"><div><p className="eyebrow">06 / OPEN_CHANNEL</p><h2>Construisons un environnement fiable.</h2><p>Une question, une opportunité ou un sujet d’architecture à explorer ?</p></div><a className="button primary" href={portfolio.links.email}>Me contacter <span>↗</span></a><div className="footer-bottom"><span>© {portfolio.name} · 2026</span><div><a href={portfolio.links.linkedin}>LinkedIn</a><a href={portfolio.links.github}>GitHub</a><a href={portfolio.links.email}>E-mail</a></div></div></footer>
    </main>
  )
}

export default App
