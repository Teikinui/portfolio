import { lazy, Suspense, useCallback, useEffect, useState, type CSSProperties } from 'react';
import { Certifications, Contact, Epitech, Expertise, Identity, Journey, Projects } from './ui/Chapters';
import { FILM_LENGTH } from './experience/chapters';
import { Brief } from './ui/Brief';
import { Header, Rail } from './ui/Chrome';
import { FilmContext, switchMode } from './ui/film';
import { warmInk } from './film/ink';

const Experience = lazy(() => import('./experience/Experience'));

/**
 * Un seul balisage, deux lectures : sans la classe `film` sur <html>, la page est un document
 * classique (texte, images fixes). Avec elle, la même page devient le plan-séquence.
 */
export function App() {
  const [film, setFilm] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => { if (document.documentElement.classList.contains('film')) setFilm(true); }, []);
  // Le moteur démarre une fois l'interface du film en place : il en lit les éléments.
  useEffect(() => {
    if (!film) return;
    let stop = () => {}, gone = false;
    const dry = warmInk();
    void import('./film/engine').then((m) => { if (!gone) stop = m.startFilm(); });
    return () => { gone = true; dry(); stop(); };
  }, [film]);
  const onReady = useCallback(() => setReady(true), []);
  const onFail = useCallback(() => {
    document.documentElement.classList.remove('film', 'day');
    setFilm(false);
    void import('./film/engine').then((m) => m.pauseScroll(false));
  }, []);

  return (
    <FilmContext value={film}>
      <a className="skip" href="#contact">Aller au contact</a>
      <button type="button" className="skip" data-film-only onClick={() => switchMode('texte')}>Lire la version texte</button>
      {film && (
        <div className="scene" data-ready={ready || undefined} aria-hidden="true">
          <Suspense fallback={null}><Experience onReady={onReady} onFail={onFail} /></Suspense>
          <canvas id="leaders" />
          <canvas id="shutter" />
        </div>
      )}
      <Header />
      <Brief />
      <main style={{ '--film-wide': FILM_LENGTH.desktop, '--film-tall': FILM_LENGTH.mobile } as CSSProperties}>
        <Identity /><Epitech /><Expertise /><Projects /><Certifications /><Journey /><Contact />
      </main>
      <Rail />
    </FilmContext>
  );
}
