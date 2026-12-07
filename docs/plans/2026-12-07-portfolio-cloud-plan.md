# Portfolio Cloud Implementation Plan

> For the executing agent: use `godmode:inline-execution` or `godmode:delegated-execution` to run this plan task by task.

**Goal:** Build a new French, one-page React/Vite portfolio for recruiters with a dark Cloud Command Center visual system.
**Design:** `docs/plans/2026-12-07-portfolio-cloud-design.md`
**Architecture:** Static client-side page with content-driven React sections, local assets, CSS tokens, and no backend. Contact uses explicit mailto/LinkedIn actions.
**Stack:** React + Vite, JavaScript or JSX, CSS, Vitest/Testing Library for component checks, Playwright for browser validation. Runtime observed locally: Node v24.21.0, npm v11.19.0 (2026-12-07). Exact dependency versions come from the generated lockfile.

## Global Constraints
- French only.
- New independent project; do not copy the old portfolio structure or assets.
- Recruiter-first readability over decorative effects.
- Dark Cloud Command Center visual direction.
- Hero title exact: « Apprenti architecte cloud, orienté systèmes, réseau et sécurité. »
- Primary CTA exact label: « Me contacter ».
- Hero includes the user's full personal photo without destructive cropping.
- Present five to six factual projects from the approved list.
- Respect keyboard focus, responsive layout, reduced motion and non-colour-only meaning.
- No backend contact form and no false sent-success state.
- Keep `.env` ignored and commit the lockfile.

## Review Focus
- Long French headings and project descriptions must not overflow at mobile widths; cover in responsive browser tests.
- Missing or slow photo assets must not collapse the hero; cover with an asset fallback check.
- The technical visual language must not reduce contrast or obscure text; cover with automated accessibility checks.
- Motion and graph decorations must disappear or simplify under reduced motion; cover with a Playwright media emulation test.
- Contact links must expose their destination and never claim a server-side submission; cover with interaction assertions.

## Sources
- Vite getting started, checked 2026-12-07: https://vite.dev/guide/
- React Learn, checked 2026-12-07: https://react.dev/learn
- Taste Skill README, checked 2026-12-07: https://github.com/Leonxlnx/taste-skill
- AWS Architecture, checked 2026-12-07: https://aws.amazon.com/architecture/
- Vercel Portfolio Templates, checked 2026-12-07: https://vercel.com/templates/portfolio

## File Map
| File | Action | Responsibility |
|---|---|---|
| `package.json` | Create | scripts and dependencies |
| `vite.config.js` | Create | Vite configuration |
| `src/main.jsx` | Create | React entry point |
| `src/App.jsx` | Create | page composition |
| `src/content/portfolio.js` | Create | factual profile, experience, projects and links |
| `src/components/CommandShell.jsx` | Create | shared technical panel/chrome |
| `src/components/Hero.jsx` | Create | identity, photo, status and contact CTA |
| `src/components/CapabilityGrid.jsx` | Create | technical domains |
| `src/components/ExperienceTimeline.jsx` | Create | professional history |
| `src/components/ProjectGrid.jsx` | Create | five/six project cards |
| `src/components/ProofPanel.jsx` | Create | education and certifications |
| `src/components/ContactFooter.jsx` | Create | final contact actions |
| `src/styles/tokens.css` | Create | palette, type, spacing, motion and breakpoints |
| `src/styles/global.css` | Create | layout, responsive rules and accessibility states |
| `src/assets/profile.*` | Add | user-provided photo, preserving source aspect ratio |
| `tests/app.test.jsx` | Create | content and primary CTA smoke tests |
| `tests/portfolio.spec.js` | Create | responsive, keyboard and reduced-motion browser checks |
| `.github/workflows/ci.yml` | Create | install, lint, test and build checks |
| `.gitignore` | Create | dependency, build and environment exclusions |
| `.gitattributes` | Create | consistent text line endings |
| `README.md` | Create | setup, run, test and build instructions |

## Tasks

### Task 1: Bootstrap the green React/Vite foundation

**Files:** project root manifests/config, `.gitignore`, `.gitattributes`, `README.md`, CI workflow, `tests/app.test.jsx`.

**Covers:** foundation for all acceptance criteria.

- [ ] Initialise a new git repository in `C:/Users/teiki/Documents/Travaux/ecole/portfolio-cloud` and scaffold React with the official Vite initializer.
- [ ] Keep one package manager only: npm; commit the generated `package-lock.json`.
- [ ] Add named scripts for format check, lint, type/syntax validation where applicable, unit tests, browser tests and production build.
- [ ] Add one passing test proving the runner can render the application shell.
- [ ] Add CI that runs the same checks on push and pull request with read-only permissions.
- [ ] Run the foundation checks locally and record green output before feature work.
- [ ] Commit: `chore: bootstrap cloud portfolio foundation`.

### Task 2: Add content model and design tokens

**Files:** `src/content/portfolio.js`, `src/styles/tokens.css`, `src/styles/global.css`.

**Covers:** factual content, visual consistency and responsive/accessibility constraints.

- [ ] Define exported content objects for profile, capabilities, three experiences, six approved projects, education, certifications and contact links.
- [ ] Keep claims exactly within the supplied CV facts; mark unavailable project URLs as absent rather than inventing them.
- [ ] Define semantic tokens for deep background, panel, cyan action, green operational state, primary/secondary text, border, spacing, typography, radius, shadow and motion.
- [ ] Define focus-visible styling, reduced-motion overrides, mobile breakpoints and overflow-safe text rules.
- [ ] Add unit assertions for required title, CTA label, project count range and factual experience labels.
- [ ] Commit: `feat: add portfolio content model and visual tokens`.

### Task 3: Implement the Cloud Command Center shell and hero

**Files:** `src/App.jsx`, `src/main.jsx`, `src/components/CommandShell.jsx`, `src/components/Hero.jsx`, global styles.

**Covers:** first-screen identity and contact acceptance criteria.

- [ ] Implement semantic page landmarks and a skip link.
- [ ] Render the exact approved hero title, profile photo, availability/status metadata and `Me contacter` CTA.
- [ ] Build technical panel chrome with restrained grid/node decoration; decorations must be aria-hidden and non-essential.
- [ ] Make the photo preserve its full source ratio; use a neutral fallback if unavailable.
- [ ] Add visible keyboard focus and a mobile layout without horizontal overflow.
- [ ] Extend tests for title visibility, CTA destination, alt text and landmark structure.
- [ ] Commit: `feat: build command center hero`.

### Task 4: Implement capabilities, experience and project sections

**Files:** `src/components/CapabilityGrid.jsx`, `src/components/ExperienceTimeline.jsx`, `src/components/ProjectGrid.jsx`, `src/components/ProofPanel.jsx`.

**Covers:** project, experience, education and certification acceptance criteria.

- [ ] Render five or six project cards from the content model with objective, technologies and factual context.
- [ ] Render capabilities grouped by cloud/access, containers/virtualisation, systems/networks/security and automation.
- [ ] Render professional experience in chronological order with readable dates and descriptions.
- [ ] Render EPITECH, BTS SIO SISR, certifications and ongoing training without inventing completion status.
- [ ] Ensure card layouts collapse to one column on narrow screens and long labels wrap safely.
- [ ] Add unit tests for project count, experience entries and heading hierarchy.
- [ ] Commit: `feat: add technical portfolio sections`.

### Task 5: Implement contact footer and interaction states

**Files:** `src/components/ContactFooter.jsx`, `src/components/CommandShell.jsx`, styles and content model.

**Covers:** explicit contact behaviour and keyboard interaction.

- [ ] Render direct email, LinkedIn and GitHub actions from content data.
- [ ] Ensure the primary CTA and final contact action use a real `mailto:` or profile URL and never display a fake submission success state.
- [ ] Add hover, active, focus-visible and reduced-motion states for all interactive controls.
- [ ] Test keyboard tab order and destination hrefs.
- [ ] Commit: `feat: add recruiter contact actions`.

### Task 6: Browser validation and quality gate

**Files:** `tests/portfolio.spec.js`, configuration as needed, README updates.

**Covers:** responsive, accessibility, reduced-motion and production readiness criteria.

- [ ] Add Playwright checks at desktop and mobile widths for no horizontal overflow, visible hero, all major sections and contact actions.
- [ ] Emulate reduced motion and assert decorative motion is disabled or simplified.
- [ ] Run keyboard navigation assertions and an accessibility scan for critical violations.
- [ ] Run format, lint, tests and production build from a clean dependency state.
- [ ] Inspect rendered screenshots at desktop and mobile and fix any visual regressions before reporting completion.
- [ ] Commit: `test: validate responsive portfolio experience`.
