import type { CSSProperties, ReactNode } from 'react';
import { BEATS, CHAPTERS, type BeatId } from '../experience/chapters';

/** Un temps du film : un texte posé sur la scène entre deux positions du défilement. Il a sa propre adresse. */
export function Beat({ id, place, children, className = '' }: { id: BeatId; place: string; children: ReactNode; className?: string }) {
  const [a, b] = BEATS[id], own = !CHAPTERS.some((c) => c.id === id);
  return (
    <div id={own ? id : undefined} className={`beat ${className}`} data-beat={id} data-place={place} style={{ '--a': a, '--b': b } as CSSProperties}>
      <div className="beat__stage">
        <div className="beat__body">{children}</div>
      </div>
    </div>
  );
}

/** Ligne révélée derrière un cache. `i` règle le décalage dans le groupe. */
export function Line({ children, i = 0, as: Tag = 'span', className = '' }: { children: ReactNode; i?: number; as?: 'span' | 'p' | 'div'; className?: string }) {
  return <Tag className={`line ${className}`} style={{ '--i': i } as CSSProperties}><span className="line__in">{children}</span></Tag>;
}

export function Fade({ children, i = 0, as: Tag = 'div', className = '' }: { children: ReactNode; i?: number; as?: 'div' | 'p' | 'ul' | 'dl' | 'ol'; className?: string }) {
  return <Tag className={`fade ${className}`} style={{ '--i': i } as CSSProperties}>{children}</Tag>;
}
