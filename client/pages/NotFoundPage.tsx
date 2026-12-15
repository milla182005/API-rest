import { Link } from 'react-router';
import { useTitre } from '../lib/portail';

export function NotFoundPage() {
  useTitre('Page introuvable');
  return (
    <div className="colonne">
      <h1>Cette page n’existe pas</h1>
      <Link to="/">Revenir au catalogue</Link>
    </div>
  );
}
