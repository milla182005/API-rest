import type { MonCompte } from '../../shared/types';
import { pluriel } from '../lib/texte';
import './Places.css';

/** Les places de réservation de l'usager, remplies ou libres. */
export function Places({ compte }: { compte: MonCompte }) {
  const prises = compte.reservations.length;
  const libres = compte.plafond - prises;

  return (
    <div className="places">
      <p>
        <strong>
          {prises} sur {compte.plafond}
        </strong>{' '}
        {libres > 0
          ? `Vous pouvez encore faire ${pluriel(libres, 'réservation')}.`
          : 'Annulez une réservation pour en faire une autre.'}
      </p>
      <div className="cases" aria-hidden="true">
        {Array.from({ length: compte.plafond }, (_, i) => (
          <span key={i} className={i < prises ? 'prise' : undefined} />
        ))}
      </div>
    </div>
  );
}
