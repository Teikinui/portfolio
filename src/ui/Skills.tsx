import { useState } from 'react';
import type { Domain } from '../content/portfolio';
import { Fade } from './Beat';
import { useFilm } from './film';

/**
 * L'explorateur d'un domaine. Dans le film : une liste de noms, un seul détail à la fois, et un trait
 * jusqu'à la pièce concernée. Dans le document : tout est déplié.
 */
export function Skills({ domain }: { domain: Domain }) {
  const [current, setCurrent] = useState(0), film = useFilm();
  let n = -1;
  return (
    <Fade i={2.4} className="skills">
      {domain.groups.map((g, gi) => (
        <div className="skills__group" key={g.label ?? gi}>
          {g.label && <h3 className="skills__label">{g.label}</h3>}
          <ul>
            {g.skills.map((s) => {
              const i = ++n, id = `${domain.id}-${i}`;
              return (
                <li key={s.name} className="skill" data-current={i === current || undefined}>
                  {film
                    ? <button type="button" data-anchor={`${domain.id}.${i}`} data-current={i === current || undefined} aria-pressed={i === current} aria-controls={id}
                        onClick={() => setCurrent(i)} onFocus={() => setCurrent(i)} onPointerEnter={(e) => { if (e.pointerType === 'mouse') setCurrent(i); }}>{s.name}</button>
                    : <h4>{s.name}</h4>}
                  <div className="skill__more" id={id}>
                    {film && <p className="skill__name" aria-hidden="true">{s.name}</p>}
                    <p>{s.use}</p>
                    {(s.xp || s.done) && (
                      <dl>
                        {s.xp && <div><dt>Expérience</dt><dd>{s.xp}</dd></div>}
                        {s.done && <div><dt>Réalisation</dt><dd>{s.done}</dd></div>}
                      </dl>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </Fade>
  );
}
