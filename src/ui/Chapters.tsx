import { useState, type CSSProperties } from 'react';
import { ansibleSteps, certifications, closing, contact, domains, epitech, figure, homelabSteps, identity, journey, memorySessions, processes, projects, type CaseStudy, type Domain } from '../content/portfolio';
import { homelabAt, type BeatId } from '../experience/chapters';
import { live } from '../experience/live';
import { Beat, Fade, Line } from './Beat';
import { CvButton } from './Cv';
import { seek, travel, useFilm } from './film';
import { ArrowDown, ArrowOut, Mail } from './icons';
import { Skills } from './Skills';
import { Study } from './Study';

const n = (i: number) => ({ '--i': i }) as CSSProperties;

export function Identity() {
  return (
    <section id="identity" aria-labelledby="name">
      <Beat id="hero" place="hero">
        <h1 id="name" className="name" aria-label={`${identity.firstName} ${identity.lastName}`}>
          <span className="name__a"><span>{identity.firstName}</span></span>
          <span className="name__b"><span>{identity.lastName}</span></span>
        </h1>
        <div className="hero__row">
          <div>
            <p className="hero__role">{identity.role}</p>
            <p className="hero__proof">{identity.proof}</p>
          </div>
          <div className="hero__more">
            <p>{identity.degree}, {identity.school}</p>
            <p className="status"><i aria-hidden="true" /><span>{identity.availability}, <span className="nb">{identity.where}</span></span></p>
          </div>
        </div>
        <div className="actions">
          <a className="btn btn--solid" href="#projects" onClick={travel('projects')}>Voir mes projets <ArrowDown /></a>
          <CvButton label="Mon CV" />
          <a className="link" href="#journey" onClick={travel('journey')}>Mon parcours</a>
          <a className="link" href="#contact" onClick={travel('contact')}>Me contacter</a>
        </div>
        <a className="cue" data-film-only href="#epitech" onClick={travel('epitech')}>Défiler</a>
      </Beat>
    </section>
  );
}

export function Epitech() {
  return (
    <section id="epitech" aria-labelledby="epitech-title">
      <Beat id="school" place="school">
        <div>
          <h2 id="epitech-title" className="t-lg"><span className="in-scene">{identity.school + ', '}</span><Line>Master of Science</Line><Line i={0.8}>Cloud</Line></h2>
          <Fade i={1.6} as="p" className="lead">{identity.school}<br /><span className="dim">{epitech.since}</span></Fade>
        </div>
        <Fade i={2.2} className="school__text">
          <p className="lead">{epitech.ambition}</p>
          <p className="body">{epitech.intro}</p>
          <p className="motto" lang="en">{epitech.motto}</p>
        </Fade>
      </Beat>
      <Beat id="award" place="left">
        <h3 className="t-xl award" aria-label={epitech.award.lines.join(' ')}>
          {epitech.award.lines.map((l, i) => <Line key={l} i={i * 1.2}>{l}</Line>)}
        </h3>
        <Fade i={4} as="p" className="lead award__org">{epitech.award.org}</Fade>
        <Fade i={4.6} as="p" className="body">{epitech.award.text}</Fade>
      </Beat>
    </section>
  );
}

const DomainBeat = ({ d }: { d: Domain }) => (
  <Beat id={d.id as BeatId} place="tech" className={`tech--${d.id}`}>
    <h2 className="t-lg">{d.title.map((t, i) => <Line key={t} i={i}>{t}</Line>)}</h2>
    <Fade i={1.8} as="p" className="phrase">{d.phrase}</Fade>
    <Skills domain={d} />
  </Beat>
);

function Processes() {
  const [current, setCurrent] = useState(0), film = useFilm();
  return (
    <Beat id="process" place="left" className="process">
      <h3 className="t-md"><Line>{processes.title}</Line></h3>
      <Fade i={1.2} as="p" className="body">{processes.text}{film && ` ${processes.hint}`}</Fade>
      <ol className="lanes steps">
        {processes.items.map((p, i) => (
          <li key={p.name} className="fade" style={n(1.6 + i * 0.6)} data-current={i === current || undefined}>
            {film
              ? <button type="button" data-anchor={`process.${i}`} data-current={i === current || undefined} aria-pressed={i === current} onClick={() => setCurrent(i)} onFocus={() => setCurrent(i)} onPointerEnter={(e) => { if (e.pointerType === 'mouse') setCurrent(i); }}><strong>{p.name}</strong><span>{p.with}</span></button>
              : <p><strong>{p.name}</strong><span>{p.with}</span></p>}
            <ul aria-label="Étapes">{p.steps.map((s, k) => <li key={s} style={{ '--k0': 0.18 + k * 0.24 + i * 0.02 } as CSSProperties}>{s}</li>)}</ul>
            <p className="lanes__where">{p.where}</p>
          </li>
        ))}
      </ol>
    </Beat>
  );
}

export function Expertise() {
  return (
    <section id="expertise" aria-label="Expertise technique">
      <DomainBeat d={domains.cloud} />
      <DomainBeat d={domains.systems} />
      <DomainBeat d={domains.security} />
      <Beat id="figure" place="figure">
        <div>
          <p className="figure"><span className="figure__n">{figure.value}</span> <Line className="figure__l">{figure.label}</Line></p>
          <Fade i={1.4} as="p" className="lead">{figure.tool}<br /><span className="dim">{figure.org}</span></Fade>
        </div>
        <Fade i={2} as="p" className="body">{figure.text}</Fade>
      </Beat>
      <DomainBeat d={domains.automation} />
      <Processes />
      <DomainBeat d={domains.ai} />
    </section>
  );
}

function HomeLab() {
  const film = useFilm();
  return (
    <ol className="route" aria-label="Le trajet d’une demande">
      {homelabSteps.map((s, i) => (
        <li key={s.name} data-lab-step={i} style={{ '--below': homelabSteps.length - i } as CSSProperties}>
          {film ? <button type="button" onClick={() => seek(homelabAt(i))}>{s.name}</button> : <h4>{s.name}</h4>}
          <p>{s.text}</p>
        </li>
      ))}
    </ol>
  );
}
function Sessions() {
  const [current, setCurrent] = useState(0), film = useFilm();
  const choose = (i: number) => { live.session = i; setCurrent(i); };
  return (
    <ol className="sessions" aria-label="Sessions de travail de l’agent">
      {memorySessions.map((s, i) => (
        <li key={s.name} data-current={i === current || undefined} style={{ '--below': memorySessions.length - i } as CSSProperties}>
          {film ? <button type="button" aria-pressed={i === current} onClick={() => choose(i)} onFocus={() => choose(i)} onPointerEnter={(e) => { if (e.pointerType === 'mouse') choose(i); }}>{s.name}</button> : <h4>{s.name}</h4>}
          <p>{s.text}</p>
        </li>
      ))}
    </ol>
  );
}
const EXTRA: Record<CaseStudy['id'], () => React.ReactNode> = {
  homelab: () => <HomeLab />,
  ansible: () => <ol className="steps tasks" aria-label="Rôles appliqués, dans l’ordre">{ansibleSteps.map((s, i) => <li key={s} style={{ '--i': i, '--k0': 0.2 + i * 0.17 } as CSSProperties}>{s}</li>)}</ol>,
  jobboard: () => null,
  memoire: () => <Sessions />,
};
export function Projects() {
  const film = useFilm();
  return (
    <section id="projects" aria-labelledby="projects-title">
      <h2 id="projects-title" className="sr">Projets</h2>
      {projects.map((p) => (
        <Beat key={p.id} id={p.id} place="left" className={`project project--${p.id}`}>
          <h3 className="t-lg"><Line>{p.title}</Line></h3>
          {p.award && <Fade i={0.8} as="p" className="prize">{p.award}</Fade>}
          <Fade i={1.2} as="p" className="body">{p.lead}{film && p.hint && ` ${p.hint}`}</Fade>
          <Fade i={1.8}>{EXTRA[p.id]()}</Fade>
          <Fade i={2.4} as="p" className="tech">{p.tech.join(', ')}</Fade>
          <Fade i={2.8}><Study p={p} /></Fade>
        </Beat>
      ))}
    </section>
  );
}

export function Certifications() {
  const film = useFilm();
  return (
    <section id="certifications" aria-labelledby="certs-title">
      <Beat id="certifications" place="certs">
        <h2 id="certs-title" className="t-md"><Line>{certifications.title}</Line></h2>
        <ul className="plaques fade" style={n(1.4)}>
          {certifications.items.map((c) => <li key={c.name + c.org}>{!film && <img src={`./certs/${c.logo}`} alt="" />}<strong>{c.name}</strong><span>{c.org}</span></li>)}
        </ul>
        <dl className="langs fade" style={n(3)}>
          {certifications.languages.map((l) => <div key={l.name}><dt>{l.name}</dt><dd>{l.level}</dd></div>)}
        </dl>
      </Beat>
    </section>
  );
}

export function Journey() {
  const place = ['left', 'left', 'right', 'left', 'left'];
  return (
    <section id="journey" aria-labelledby="journey-title">
      <h2 id="journey-title" className="sr">Parcours, de Tahiti à Paris</h2>
      {journey.map((s, i) => (
        <Beat key={s.id} id={s.id as BeatId} place={place[i]} className={`stop stop--${s.id}`}>
          <p className="date"><Line>{s.date}</Line></p>
          <h3 className={i === 0 ? 't-xl' : 't-lg'}><Line i={0.6}>{s.title}</Line></h3>
          <Fade i={1.4} as="p" className="lead">{s.place}</Fade>
          <ul className="points">{s.items.map(({ text, to }, k) => <li key={text} className="fade" style={n(2 + k * 0.4)}>{to ? <a href={`#${to}`} onClick={travel(to)} title="Voir la scène">{text}</a> : text}</li>)}</ul>
        </Beat>
      ))}
    </section>
  );
}

export function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-title">
      <Beat id="contact" place="contact">
        <h2 id="contact-title" className="t-xl closing" aria-label={closing.lines.join(' ')}>{closing.lines.map((l, i) => <Line key={l} i={i}>{l}</Line>)}</h2>
        <Fade i={1.6} className="contact__who">
          <p className="lead">{identity.firstName} {identity.lastName} <br /><span className="dim">{identity.degree}, {identity.school}</span></p>
          <p className="status"><i aria-hidden="true" /><span>{closing.goal}</span></p>
        </Fade>
        <Fade i={2.1} as="dl" className="facts">
          {closing.facts.map((f) => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}
          <div><dt>E-mail</dt><dd><a href={`mailto:${contact.email}`}>{contact.email}</a></dd></div>
        </Fade>
        <Fade i={2.6} className="actions">
          <a className="btn btn--solid" href={`mailto:${contact.email}`}>Me contacter <Mail /></a>
          <a className="btn btn--quiet" href={contact.linkedin} target="_blank" rel="noreferrer">LinkedIn <ArrowOut /></a>
          <a className="btn btn--quiet" href={contact.github} target="_blank" rel="noreferrer">GitHub <ArrowOut /></a>
        </Fade>
      </Beat>
    </section>
  );
}
