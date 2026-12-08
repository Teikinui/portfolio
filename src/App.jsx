import { useEffect, useState } from 'react'
import { portfolio } from './content/portfolio'
import ProjectIllustration from './ProjectIllustration'
import Skills from './components/Skills'
import { SectionNav, ActionLink, ThemeSwitch } from './components/PortfolioUI'
import './App.css'

function App() {
  const [theme, setTheme] = useState(() => {
    if (typeof window === 'undefined') return 'light'
    try { return window.localStorage.getItem('portfolio-theme') === 'dark' ? 'dark' : 'light' } catch { return 'light' }
  })
  const [activeSection, setActiveSection] = useState('top')

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try { window.localStorage.setItem('portfolio-theme', theme) } catch { /* Storage may be unavailable. */ }
  }, [theme])

  useEffect(() => {
    const ids = ['top', 'about', 'skills', 'projects', 'experience', 'contact']
    const updateActive = () => {
      const threshold = document.querySelector('.site-header')?.getBoundingClientRect().height ?? 0
      const current = [...ids].reverse().find((id) => {
        const element = document.getElementById(id)
        return element && element.getBoundingClientRect().top <= threshold + 180
      })
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
      setActiveSection(atEnd ? 'contact' : current ?? 'top')
    }
    updateActive()
    window.addEventListener('scroll', updateActive, { passive: true })
    window.addEventListener('resize', updateActive)
    return () => { window.removeEventListener('scroll', updateActive); window.removeEventListener('resize', updateActive) }
  }, [])

  return <div className="portfolio-app">
    <a className="skip-link" href="#content">Aller au contenu</a>
    <header className="site-header"><div className="header-inner"><a className="brand" href="#top" aria-label="Teikinui Decian, retour en haut">Teikinui<span> Decian.</span></a><SectionNav active={activeSection} onNavigate={setActiveSection} /><div className="header-actions"><ThemeSwitch theme={theme} onToggle={() => setTheme(theme === 'dark' ? 'light' : 'dark')} /><a className="header-email" href={portfolio.links.email}>Me contacter <span aria-hidden="true">↗</span></a></div></div></header>
    <main id="content" className="site-content">
      <section id="top" className="hero section-wrap" aria-labelledby="hero-title"><div className="hero-topline"><span>Teikinui Decian</span><span>Portfolio / architecture cloud</span><span>Évry-Courcouronnes, France</span></div><div className="hero-stage"><div className="hero-content"><h1 id="hero-title">Dessiner<br />des systèmes<span className="accent">.</span></h1><p className="hero-role">Apprenti architecte cloud</p><p className="hero-intro">{portfolio.intro}</p><div className="hero-actions"><ActionLink href={portfolio.links.email}>Me contacter</ActionLink><a className="text-link" href="#projects">Explorer les projets <span aria-hidden="true">↓</span></a></div></div><div className="hero-photo"><span className="photo-index" aria-hidden="true">TD / 2026</span><img src="/assets/photo-profil.webp" alt="Portrait de Teikinui Decian en pied" /><span className="photo-axis" aria-hidden="true">SYSTÈMES — RÉSEAUX — CLOUD</span></div></div><div className="hero-baseline"><span>{portfolio.availability}</span><span>Défiler pour découvrir ↓</span></div></section>

      <nav className="proof-index section-wrap" aria-label="Accès direct aux réalisations"><p>Trois façons de lire mon travail</p><a href="#project-P-01"><span>01 / Relier</span><strong>Infrastructure sécurisée</strong><span aria-hidden="true">↗</span></a><a href="#project-P-02"><span>02 / Reproduire</span><strong>Automatisation Ansible</strong><span aria-hidden="true">↗</span></a><a href="#project-P-03"><span>03 / Construire</span><strong>Tanière Jobboard</strong><span aria-hidden="true">↗</span></a></nav>

      <section id="about" className="about section-wrap" aria-labelledby="about-title"><div className="section-heading"><h2 id="about-title">À propos</h2><p>Du réseau aux services, je conçois les liens qui rendent une infrastructure fiable.</p></div><div className="about-panel"><p>Du besoin à l’architecture, je m’intéresse autant aux chemins d’accès qu’aux services qu’ils rendent possibles.</p><a className="text-link" href="#experience">Voir mon parcours <span aria-hidden="true">↓</span></a></div></section>

      <Skills />

      <section id="projects" className="projects section-wrap" aria-labelledby="projects-title"><div className="section-heading"><h2 id="projects-title">Projets</h2><p>Six manières d’apprendre, de construire et de documenter.</p></div><div className="project-list">{portfolio.projects.map((project, index) => <article className="project" id={`project-${project.id}`} key={project.id}><div className="project-copy"><span className="project-number">Étude {String(index + 1).padStart(2, '0')} — {String(portfolio.projects.length).padStart(2, '0')}</span><p className="project-kind">{project.kind}</p><h3>{project.title}</h3><p className="project-description">{project.description}</p><ul className="stack" aria-label="Technologies">{project.stack.map((item) => <li key={item}>{item}</li>)}</ul></div><ProjectIllustration project={project} /></article>)}</div></section>

      <section id="experience" className="experience section-wrap" aria-labelledby="experience-title"><div className="section-heading"><h2 id="experience-title">Parcours</h2><p>Des systèmes en production aux architectures que j’apprends à concevoir.</p></div><div className="timeline">{portfolio.experience.map((item) => <article className="timeline-item" key={item.company}><span className="period">{item.period}</span><div><h3>{item.role}</h3><p className="company">{item.company}</p><p>{item.detail}</p></div></article>)}</div><div className="education-panel"><h3>Formation</h3><div className="education-list">{portfolio.education.map(([period, school, degree]) => <div className="education-row" key={school}><span className="education-period">{period}</span><strong>{school}</strong><span className="education-degree">{degree}</span></div>)}</div><article className="education-courses" aria-labelledby="courses-title"><div className="courses-copy"><span className="courses-index">Étude de projet / en cours</span><h3 id="courses-title">Mes Cours<span className="accent">.</span></h3><p>Je construis un projet web interactif pour accompagner mes formations : explorer les cours et rendre les notions plus faciles à parcourir et à réviser.</p><span className="courses-type">Projet personnel · apprentissage interactif</span></div><div className="courses-preview" aria-hidden="true"><span>MES COURS / 01</span><div className="courses-preview-card"><span>01 — Explorer</span><strong>Un cours,<br />une notion.</strong><span>Comprendre → pratiquer → réviser</span></div><span>ATLAS / APPRENDRE EN CONSTRUISANT</span></div><a className="courses-link" href={portfolio.links.courses} target="_blank" rel="noopener noreferrer"><span>Découvrir le projet Mes Cours</span><span className="courses-link-note">Projet web interactif (nouvel onglet)</span><span className="courses-arrow" aria-hidden="true">↗</span></a></article><h3>Certifications & formations</h3><ul className="certs">{portfolio.certifications.map((cert) => <li key={cert}>{cert}</li>)}</ul></div></section>

      <footer id="contact" className="contact section-wrap"><h2>Parlons de votre prochain projet.</h2><ActionLink href={portfolio.links.email} className="contact-action">Me contacter</ActionLink><div className="footer-bottom"><span>© {portfolio.name} · 2026</span><div><a href={portfolio.links.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a><a href={portfolio.links.github} target="_blank" rel="noopener noreferrer">GitHub ↗</a><a href={portfolio.links.email}>E-mail ↗</a></div></div></footer>
    </main>
  </div>
}

export default App
