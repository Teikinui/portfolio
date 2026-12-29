import { useEffect, useRef } from 'react';
import type { CaseStudy } from '../content/portfolio';
import { hold, useFilm } from './film';
import { ArrowOut, Close, Plus } from './icons';

function Body({ p }: { p: CaseStudy }) {
  return (
    <>
      <dl className="study__list">{p.study.map((s) => <div key={s.label}><dt>{s.label}</dt><dd>{s.text}</dd></div>)}
        <div><dt>Technologies</dt><dd className="tech">{p.tech.join(', ')}</dd></div>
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
  const film = useFilm(), ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    const resume = () => hold(false);
    d.addEventListener('close', resume);
    return () => d.removeEventListener('close', resume);
  }, [film]);
  if (!film) return <div className="study-inline"><Body p={p} />{p.repo && <a className="link" href={p.repo.url} target="_blank" rel="noreferrer">{p.repo.label} <ArrowOut size={14} /></a>}</div>;
  const close = () => ref.current?.close();
  return (
    <div className="actions">
      <button type="button" className="btn btn--solid" aria-haspopup="dialog" onClick={() => { ref.current?.showModal(); hold(true); }}>Étude de cas <Plus size={14} /></button>
      {p.repo && <a className="btn btn--quiet" href={p.repo.url} target="_blank" rel="noreferrer">GitHub <ArrowOut size={14} /></a>}
      <dialog ref={ref} className="study" aria-labelledby={`study-${p.id}`} data-lenis-prevent onClick={(e) => { if (e.target === ref.current) close(); }}>
        <div className="study__in">
          <header className="study__head">
            <div><p className="tech">{p.kind}</p><h3 id={`study-${p.id}`}>{p.title}</h3></div>
            <button type="button" className="study__close" onClick={close}>Fermer <Close /></button>
          </header>
          <p className="lead">{p.lead}</p>
          {p.award && <p className="prize">{p.award}</p>}
          <Body p={p} />
          {p.repo && <a className="link" href={p.repo.url} target="_blank" rel="noreferrer">{p.repo.label} <ArrowOut size={14} /></a>}
        </div>
      </dialog>
    </div>
  );
}
