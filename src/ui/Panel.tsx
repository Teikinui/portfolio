import { useEffect, useRef, type ReactNode } from 'react';
import { hold } from './film';
import { Close } from './icons';

/** Ouvre un panneau de lecture depuis n'importe où ; le film attend derrière. */
export const openPanel = (id: string) => {
  const d = document.getElementById(id) as HTMLDialogElement | null;
  if (d && !d.open) { d.showModal(); d.firstElementChild!.scrollTop = 0; hold(true); }
};
export const closePanel = (id: string) => (document.getElementById(id) as HTMLDialogElement | null)?.close();

/** Un panneau de lecture à côté de la scène. <dialog> gère le focus, Échap et le retour au bouton. */
export function Panel({ id, kind, title, children }: { id: string; kind: string; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!, resume = () => hold(false);
    // Sur le fond, la molette et le doigt ne font pas défiler le film caché derrière
    const still = (e: Event) => { if (e.target === d) e.preventDefault(); };
    d.addEventListener('close', resume);
    d.addEventListener('wheel', still, { passive: false });
    d.addEventListener('touchmove', still, { passive: false });
    return () => { d.removeEventListener('close', resume); d.removeEventListener('wheel', still); d.removeEventListener('touchmove', still); };
  }, []);
  return (
    <dialog ref={ref} id={id} className="study" aria-labelledby={`${id}-title`} data-lenis-prevent onClick={(e) => { if (e.target === ref.current) closePanel(id); }}>
      <div className="study__in">
        <header className="study__head">
          <div><h2 id={`${id}-title`}>{title}</h2><p className="tech">{kind}</p></div>
          <button type="button" className="study__close" onClick={() => closePanel(id)}>Fermer <Close /></button>
        </header>
        {children}
      </div>
    </dialog>
  );
}
