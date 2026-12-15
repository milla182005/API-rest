import type { Livre } from '../../shared/types';
import { apparence } from './apparence';
import './Couverture.css';

/** Couverture dessinée, en attendant de vraies images. Décorative : le titre est toujours écrit à côté. */
export function Couverture({ livre }: { livre: Livre }) {
  const { motif, style } = apparence(livre);
  return (
    <span className={`face couverture motif${motif}`} style={style} aria-hidden="true">
      <span className="auteur">{livre.auteur}</span>
      <span className="titre">{livre.titre}</span>
    </span>
  );
}

export function Tranche({ livre }: { livre: Livre }) {
  const { style } = apparence(livre);
  return (
    <span className="face tranche" style={style} aria-hidden="true">
      <span className="marque-tranche" />
      <span className="titre">{livre.titre}</span>
      <span className="annee">{livre.annee}</span>
    </span>
  );
}
