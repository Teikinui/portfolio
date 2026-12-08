import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'

const app = fs.readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8')
const content = fs.readFileSync(new URL('../src/content/portfolio.js', import.meta.url), 'utf8')
const css = fs.readFileSync(new URL('../src/App.css', import.meta.url), 'utf8')
const diagrams = fs.readFileSync(new URL('../src/ProjectIllustration.jsx', import.meta.url), 'utf8')
const ui = fs.readFileSync(new URL('../src/components/PortfolioUI.jsx', import.meta.url), 'utf8')
const skills = fs.readFileSync(new URL('../src/components/Skills.jsx', import.meta.url), 'utf8')

test('portfolio keeps the professional positioning and primary mail CTA', () => {
  assert.match(content, /Apprenti architecte cloud/)
  assert.match(app, /portfolio\.links\.email/)
  assert.match(content, /mailto:teikinui\.decian@gmail\.com/)
})

test('portfolio presents six projects including the CI project in progress', () => {
  assert.equal((content.match(/id: 'P-0[1-6]'/g) ?? []).length, 6)
  assert.match(content, /CI GitHub Actions · Chocolatine/)
  assert.match(content, /projet en cours \/ CI/)
})

test('portfolio avoids fabricated telemetry and exposes meaningful sections', () => {
  assert.doesNotMatch(app, /LATENCY|All systems nominal|NETWORK_STATUS/)
  for (const id of ['experience', 'projects', 'contact']) assert.match(app, new RegExp(`id="${id}"`))
  assert.match(app, /alt="Portrait de Teikinui Decian en pied"/)
})

test('theme toggle is explicit, persistent, and light by default', () => {
  assert.match(app, /localStorage\.getItem\('portfolio-theme'\) === 'dark' \? 'dark' : 'light'/)
  assert.match(app, /localStorage\.setItem\('portfolio-theme', theme\)/)
  assert.match(ui, /aria-label={`Activer le thème/)
  assert.match(ui, /aria-pressed={theme === 'dark'}/)
  assert.match(css, /html\[data-theme='dark'\]/)
})

test('editorial project chapters replace uniform cards and keep the photograph uncropped', () => {
  assert.match(app, /className="project-list"/)
  assert.match(app, /className="project"/)
  assert.doesNotMatch(app, /project-grid|project-card|PROFILE_CARD/)
  assert.match(css, /\.portrait|\.hero-photo img/)
  assert.match(css, /object-fit:contain/)
  assert.match(app, /className="skip-link"/)
  assert.match(app, /rel="noopener noreferrer"/)
})

test('five accessible system diagrams and a real Jobboard capture preserve factual labels', () => {
  assert.equal((diagrams.match(/if \(id === 'P-0[1-5]'\)/g) ?? []).length, 5)
  assert.match(diagrams, /role="img" aria-label={labels\[id\]}/)
  assert.match(diagrams, /taniere-jobboard-mobile\.png/)
  assert.match(diagrams, /taniere-jobboard-desktop\.png/)
  assert.match(diagrams, /Interface réelle · données de démonstration/)
  assert.match(diagrams, /Seulement après validation complète/)
  assert.match(diagrams, /diagram-dashed/)
  assert.match(css, /\.diagram-small\{font-size:24px/)
})

test('six anchors share active navigation and persistent mobile access', () => {
  for (const id of ['top', 'about', 'skills', 'projects', 'experience', 'contact']) {
    assert.match(id === 'skills' ? skills : app, new RegExp(`id="${id}"`))
    assert.match(ui, new RegExp(`'${id}'`))
  }
  assert.match(app, /window.addEventListener\('scroll', updateActive, \{ passive: true \}\)/)
  assert.match(app, /getBoundingClientRect\(\)\.top <= threshold \+ 180/)
  assert.match(ui, /aria-current={active === id \? 'location' : undefined}/)
  assert.match(app, /<header className="site-header">/)
  assert.equal((app.match(/<SectionNav active={activeSection} onNavigate={setActiveSection} \/>/g) ?? []).length, 1)
  assert.match(ui, /onClick={\(\) => onNavigate\(id\)}/)
  assert.match(css, /\.site-header\{position:sticky/)
  assert.match(css, /\.section-nav\{display:flex/)
  assert.match(css, /scroll-padding-top:100px/)
})

test('skills retain factual domains and mark Chocolatine CI/CD as unfinished', () => {
  for (const term of ['Cloudflare Zero Trust', 'Tunnel', 'Entra ID', 'Docker', 'Arcane', 'VMware', 'Proxmox', 'Linux', 'Cisco', 'DNS', 'DHCP', 'VPN', 'FortiGate', 'OPNsense', 'WireGuard', 'SOC', 'Ansible', 'PowerShell', 'Bash', 'Python']) assert.ok(content.includes(term), term)
  for (const term of ['GitHub Actions', 'build, tests et lint automatisés', 'synchronisation conditionnelle', 'Chocolatine en cours', 'aucun déploiement en production']) assert.ok(content.includes(term), term)
  assert.match(skills, /aria-hidden="true"/)
  assert.match(skills, /<h3>{title}<\/h3>/)
  assert.match(skills, /portfolio\.capabilities\.map/)
  assert.doesNotMatch(skills, /percent|progressbar|badge/)
  assert.match(content, /id: 'automation'.*pipeline: 'CI\/CD/)
  assert.doesNotMatch(content, /id: 'cicd'/)
  assert.match(skills, /<h4>Intégration continue \/ CI\/CD<\/h4>/)
  assert.match(css, /\.skill-group--automation/)
})

test('functional proof cards and restrained interactions link to real studies', () => {
  assert.match(app, /className="proof-index section-wrap"/)
  for (const id of ['P-01', 'P-02', 'P-03']) assert.match(app, new RegExp(`#project-${id}`))
  assert.ok(app.includes('id={`project-${project.id}`}'))
  assert.match(css, /\.skill-group:hover\{transform:translateY\(-2px\)/)
  assert.match(css, /\.proof-index a:focus-visible/)
  assert.match(css, /\.proof-index a:active/)
  assert.match(css, /@keyframes hero-arrive/)
})

test('formation is an editorial list and Mes Cours is a safe interactive project link', () => {
  assert.match(content, /courses: 'https:\/\/mes-cours-gui\.vercel\.app\/'/)
  assert.match(app, /className="education-list"/)
  assert.match(content, /'2026 — 2029', 'EPITECH Paris', 'Master of Science Cloud'/)
  assert.match(content, /'2022 — 2024', 'BTS SIO · option SISR'/)
  assert.match(app, /<article className="education-courses" aria-labelledby="courses-title">/)
  assert.match(app, /<h3 id="courses-title">Mes Cours/)
  assert.match(app, /Projet web interactif/)
  assert.match(app, /href={portfolio\.links\.courses} target="_blank" rel="noopener noreferrer"/)
  assert.match(app, /nouvel onglet/)
  assert.match(css, /\.education-list\{grid-column:1\/-1/)
  assert.match(css, /\.courses-link:hover,\.courses-link:focus-visible/)
  assert.match(css, /\.education-courses\{grid-template-columns:1fr;padding:25px/)
})

test('responsive and accessible presentation guards remain present', () => {
  assert.match(css, /@media\(max-width:700px\)/)
  assert.match(css, /prefers-reduced-motion:reduce/)
  assert.match(css, /:focus-visible/)
  assert.match(css, /overflow:clip/)
})
