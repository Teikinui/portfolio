import { useEffect } from 'react';
import { closing, contact, domains, identity, journey, LEVELS, projects, type Domain, type Skill } from '../content/portfolio';
import { CvButton } from './Cv';
import { travel } from './film';
import { ArrowOut, Mail } from './icons';
import { closePanel, openPanel, Panel } from './Panel';

const of = (d: Domain) => d.groups.flatMap((g) => g.skills);
const list = (skills: Skill[]) => [...new Set(skills.map((s) => s.name))].join(', ');
const { ai, ...core } = domains, infra = Object.values(core).flatMap(of);
const names = (level?: Skill['level']) => list(infra.filter((s) => s.level === level));
const close = () => closePanel('bref');

/** Le profil en trente secondes. Rien n'est écrit ici : tout vient du contenu. S'ouvre aussi par le lien #bref. */
export function Brief() {
  useEffect(() => {
    const check = () => { if (location.hash === '#bref') openPanel('bref'); };
    check();
    window.addEventListener('hashchange', check);
    return () => window.removeEventListener('hashchange', check);
  }, []);
  return (
    <Panel id="bref" kind="En bref" title={`${identity.firstName} ${identity.lastName}`}>
      <p className="lead">{identity.hello} {identity.role}. {identity.proof}</p>
      <p className="status brief__status"><i aria-hidden="true" /><span>{closing.goal}, <span className="nb">{identity.where}</span></span></p>
      <div className="actions">
        <CvButton className="btn btn--solid" />
        <a className="btn btn--quiet" href={`mailto:${contact.email}`}>Me contacter <Mail /></a>
        <a className="btn btn--quiet" href={contact.linkedin} target="_blank" rel="noreferrer">LinkedIn <ArrowOut /></a>
      </div>
      <h3>Expérience</h3>
      <ol className="brief__jobs">
        {journey.filter((j) => j.job).toReversed().map((j) => (
          <li key={j.id}>
            <p className="date">{j.date}</p>
            <h4><a href={`#${j.id}`} onClick={travel(j.id, close)}>{j.title}</a></h4>
            <p className="dim">{j.place}</p>
            <ul>{j.items.map((i) => <li key={i.text}>{i.text}</li>)}</ul>
          </li>
        ))}
      </ol>
      <h3>Compétences, selon l’endroit où je les ai pratiquées</h3>
      <dl className="study__list">
        {(Object.keys(LEVELS) as (keyof typeof LEVELS)[]).map((l) => <div key={l}><dt>{LEVELS[l]}</dt><dd>{names(l)}</dd></div>)}
        <div><dt>{ai.title.join(' ')}</dt><dd>{list(of(ai))}</dd></div>
        <div><dt>Autres outils</dt><dd>{names()}</dd></div>
      </dl>
      <h3>Projets</h3>
      <ul className="brief__projects">
        {projects.map((p) => <li key={p.id}><a href={`#${p.id}`} onClick={travel(p.id, close)}>{p.title}</a><span>{p.award ?? p.kind}</span></li>)}
      </ul>
      <h3>Alternance</h3>
      <dl className="facts">{closing.facts.map((f) => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}</dl>
    </Panel>
  );
}
