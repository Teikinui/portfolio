import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { contact, credits, domains, projects, source } from '../content/portfolio';
import { CHAPTERS } from '../experience/chapters';
import { CvButton } from './Cv';
import { hold, switchMode, travel } from './film';
import { Close } from './icons';
import { openPanel } from './Panel';

export function Header() {
  const dialog = useRef<HTMLDialogElement>(null), close = () => dialog.current?.close();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    const resume = () => { hold(false); setOpen(false); };
    d.addEventListener('close', resume);
    return () => d.removeEventListener('close', resume);
  }, []);

  return (
    <header className="top">
      <a className="top__brand" href="#identity" onClick={travel('identity')} aria-label="Teikinui DECIAN, retour au début">
        <b>TD.</b><span>Teikinui DECIAN</span>
      </a>
      <nav className="top__nav" aria-label="Navigation principale">
        <button type="button" className="top__brief" aria-haspopup="dialog" onClick={() => openPanel('bref')}>En bref</button>
        <a className="top__text" href="#projects" onClick={travel('projects')}>Projets</a>
        <button type="button" className="top__text" data-film-only onClick={() => switchMode('texte')}>Version texte</button>
        <button type="button" className="top__text" data-text-only onClick={() => switchMode('film')}>Version 3D</button>
        <button type="button" onClick={() => { dialog.current?.showModal(); setOpen(true); hold(true); }} aria-haspopup="dialog" aria-expanded={open}>Menu</button>
        <a href="#contact" onClick={travel('contact')}>Contact</a>
      </nav>

      <dialog ref={dialog} className="menu" aria-label="Menu" data-lenis-prevent onClick={(e) => { if (e.target === dialog.current) close(); }}>
        <div className="menu__in">
          <button type="button" className="menu__close" onClick={close}>Fermer <Close /></button>
          <ol className="menu__chapters">
            {CHAPTERS.map((c, i) => <li key={c.id} style={{ '--i': i } as CSSProperties}><a href={`#${c.id}`} onClick={travel(c.id, close)}><i>{c.n}</i>{c.label}</a></li>)}
          </ol>
          <div className="menu__side">
            <div>
              <h2>Compétences</h2>
              <ul>{Object.values(domains).map((d) => <li key={d.id}><a href={`#${d.id}`} onClick={travel(d.id, close)}>{d.title.join(' ')}</a></li>)}</ul>
            </div>
            <div>
              <h2>Projets</h2>
              <ul>{projects.map((p) => <li key={p.id}><a href={`#${p.id}`} onClick={travel(p.id, close)}>{p.title}</a></li>)}</ul>
            </div>
            <div>
              <h2>Me joindre</h2>
              <ul>
                <li><a href={`mailto:${contact.email}`}>{contact.email}</a></li>
                <li><a href={contact.linkedin} target="_blank" rel="noreferrer">LinkedIn</a></li>
                <li><a href={contact.github} target="_blank" rel="noreferrer">GitHub</a></li>
              </ul>
            </div>
            <div className="menu__foot">
              <CvButton className="btn btn--solid" />
              <button type="button" className="link" data-film-only onClick={() => switchMode('texte')}>Lire la version texte</button>
              <button type="button" className="link" data-text-only onClick={() => switchMode('film')}>Lancer l’expérience 3D</button>
              <p className="menu__credits"><a href={source.url} target="_blank" rel="noreferrer">{source.label}</a>. {credits.text} <a href={credits.url} target="_blank" rel="noreferrer">{credits.label}</a></p>
            </div>
          </div>
        </div>
      </dialog>
    </header>
  );
}

export function Rail() {
  return (
    <div className="rail">
      <nav aria-label="Progression dans l’expérience"><ol>
        {CHAPTERS.map((c) => (
          <li key={c.id} style={{ flexGrow: c.to - c.from }}>
            <a href={`#${c.id}`} data-chapter={c.id} onClick={travel(c.id)}><span><i>{c.n}</i> {c.label}</span></a>
          </li>
        ))}
      </ol></nav>
      <div className="rail__bar" aria-hidden="true" />
    </div>
  );
}
