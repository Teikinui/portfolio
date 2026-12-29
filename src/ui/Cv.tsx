import { resume } from '../content/portfolio';
import { Download } from './icons';

export function CvButton({ className = 'btn btn--quiet', label = 'Télécharger mon CV' }: { className?: string; label?: string }) {
  return <a className={className} href={`./cv/${resume.file}`} download>{label} <Download /></a>;
}
