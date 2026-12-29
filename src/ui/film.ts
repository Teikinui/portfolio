import { createContext, useContext, type MouseEvent } from 'react';
import { landing } from '../experience/chapters';

/** Vrai quand la page est jouée en plan-séquence, faux quand elle se lit comme un document. */
export const FilmContext = createContext(false);
export const useFilm = () => useContext(FilmContext);

const isFilm = () => document.documentElement.classList.contains('film');
/** Lien interne : une ancre normale dans le document, un déplacement de caméra dans le film. */
export function travel(hash: string, before?: () => void) {
  return (e: MouseEvent) => {
    before?.();
    const p = landing(hash);
    if (!isFilm() || e.metaKey || e.ctrlKey || p === undefined) return;
    e.preventDefault();
    void import('../film/engine').then((m) => { m.pauseScroll(false); void m.goTo(p); });
  };
}
export const seek = (p: number) => { void import('../film/engine').then((m) => { void m.goTo(p); }); };
export const hold = (on: boolean) => { if (isFilm()) void import('../film/engine').then((m) => m.pauseScroll(on)); };

export function switchMode(mode: 'texte' | 'film') {
  try { localStorage.setItem('td-mode', mode); } catch { /* stockage indisponible : le paramètre d'URL suffit */ }
  const u = new URL(location.href);
  u.searchParams.set('mode', mode);
  location.href = u.toString();
  if (u.hash) location.reload();
}
