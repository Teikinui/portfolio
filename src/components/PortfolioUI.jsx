const sections = [
  ['top', 'Accueil'],
  ['about', 'À propos'],
  ['skills', 'Compétences'],
  ['projects', 'Projets'],
  ['experience', 'Parcours'],
  ['contact', 'Contact'],
]

export function SectionNav({ active, onNavigate }) {
  return <nav className="section-nav" aria-label="Navigation principale">{sections.map(([id, label]) => <a key={id} href={`#${id}`} onClick={() => onNavigate(id)} aria-current={active === id ? 'location' : undefined}><span className="nav-marker" aria-hidden="true" />{label}</a>)}</nav>
}

export function ActionLink({ href, children, secondary = false, className = '' }) {
  return <a className={`${secondary ? 'action-link secondary' : 'action-link primary'} ${className}`} href={href}>{children}<span aria-hidden="true">↗</span></a>
}

export function ThemeSwitch({ theme, onToggle }) {
  const next = theme === 'dark' ? 'clair' : 'sombre'
  return <button className="theme-toggle" type="button" aria-label={`Activer le thème ${next}`} aria-pressed={theme === 'dark'} onClick={onToggle}><span className="theme-indicator" aria-hidden="true" />Thème {theme === 'dark' ? 'sombre' : 'clair'}</button>
}
