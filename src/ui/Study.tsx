import type { CSSProperties } from 'react';
import type { CaseStudy } from '../content/portfolio';
import { useFilm } from './film';
import { ArrowOut, Plus } from './icons';
import { openPanel, Panel } from './Panel';

function Body({ p }: { p: CaseStudy }) {
  const film = useFilm();
  return (
    <>
      <ol className="flow" aria-label="Schéma d’architecture">{p.flow.map((f, i) => <li key={f.name} style={{ '--i': i } as CSSProperties}><strong>{f.name}</strong><span>{f.role}</span></li>)}</ol>
      <dl className="study__list">{p.study.map((s) => <div key={s.label}><dt>{s.label}</dt><dd>{s.text}</dd></div>)}
        {film && <div><dt>Technologies</dt><dd className="tech">{p.tech.join(', ')}</dd></div>}
      </dl>
      {p.id === 'jobboard' && (
        <div className="study__shots">
          <img src="./projects/jobboard-annonces.webp" width={1600} height={1000} loading="lazy" alt="Page d’accueil de Job Board : recherche d’annonces par mot-clé, lieu et type de contrat." />
          <img src="./projects/jobboard-admin.webp" width={1100} height={688} loading="lazy" alt="Espace d’administration de Job Board : tableau des annonces, avec modification et suppression." />
        </div>
      )}
    </>
  );
}

/** L'étude de cas : dépliée dans le document, dans un panneau de lecture par-dessus la scène dans le film. */
export function Study({ p }: { p: CaseStudy }) {
  const film = useFilm(), id = `study-${p.id}`;
  const repo = p.repo && <a className="link" href={p.repo.url} target="_blank" rel="noreferrer">{p.repo.label} <ArrowOut size={14} /></a>;
  if (!film) return <div className="study-inline"><Body p={p} />{repo}</div>;
  return (
    <div className="actions">
      <button type="button" className="btn btn--solid" aria-haspopup="dialog" onClick={() => openPanel(id)}>Étude de cas <Plus size={14} /></button>
      {p.repo && <a className="btn btn--quiet" href={p.repo.url} target="_blank" rel="noreferrer">GitHub <ArrowOut size={14} /></a>}
      <Panel id={id} kind={p.kind} title={p.title}>
        <p className="lead">{p.lead}</p>
        {p.award && <p className="prize">{p.award}</p>}
        <Body p={p} />
        {repo}
      </Panel>
    </div>
  );
}
