import { contact, resumes } from '../content/portfolio';
import { Download } from './icons';

const url = (file: string) => (__CV_FILES__.includes(file) ? `./cv/${file}` : null);
export function CvButton({ className = 'btn btn--quiet', label = 'Télécharger mon CV' }: { className?: string; label?: string }) {
  return <a className={className} href={`./cv/${resumes[0].file}`} download>{label} <Download /></a>;
}

/** Les quatre versions, toujours visibles : rien à déplier, donc rien qui déborde. */
export function CvList() {
  return (
    <div className="cvs">
      <h3>Quatre versions de mon CV</h3>
      <ul>
        {resumes.map((r) => {
          const href = url(r.file);
          return (
            <li key={r.id}>
              {href
                ? <a href={href} download><span>{r.label}</span><Download size={14} /></a>
                : <a href={`mailto:${contact.email}?subject=${encodeURIComponent(`Votre CV, version ${r.label}`)}`}><span>{r.label}, sur demande</span></a>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
