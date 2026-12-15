import type { ReactNode } from 'react';
import type { LivreDisponible } from '../../shared/types';
import { pluriel } from '../lib/texte';
import { AvisLivre } from './AvisLivre';
import './FicheLivre.css';

type Props = {
  livre: LivreDisponible;
  onNoter: (etoiles: number) => Promise<void>;
  /** Boutons et liens placés sous le stock */
  actions: ReactNode;
};

/** Détails du livre mis en avant sous l'étagère. */
export function FicheLivre({ livre, onNoter, actions }: Props) {
  return (
    <section className="en-avant" aria-label="Livre choisi">
      <div className="details">
        <div aria-live="polite">
          <h2>{livre.titre}</h2>
          <p className="auteur">
            {livre.auteur}, {livre.annee}
          </p>
        </div>
        <AvisLivre key={livre.id} livre={livre} onNoter={onNoter} />
        <p className={livre.disponibles > 0 ? 'statut' : 'statut alerte'}>
          {livre.disponibles > 0
            ? `${pluriel(livre.disponibles, 'disponible')} sur ${livre.exemplaires}`
            : 'Aucun exemplaire disponible'}
        </p>
        <div className="boutons">{actions}</div>
        <p className="resume">{livre.resume}</p>
        <p className="doux">
          {livre.categorie}, à la médiathèque {livre.mediatheque.nom}
        </p>
      </div>
    </section>
  );
}
