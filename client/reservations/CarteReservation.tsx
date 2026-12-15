import type { MaReservation } from '../../shared/types';
import { Couverture } from '../livres/Couverture';
import { Infos } from '../ui/Infos';
import './CarteReservation.css';

type Props = {
  reservation: MaReservation;
  onPresenter: () => void;
  onModifier: () => void;
  onAnnuler: () => void;
};

/** Une réservation de la liste. À placer dans <ul className="reservations">. */
export function CarteReservation({ reservation, onPresenter, onModifier, onAnnuler }: Props) {
  const { livre, quantite, retrait } = reservation;
  return (
    <li>
      <Couverture livre={livre} />
      <div className="infos">
        <h2>{livre.titre}</h2>
        <p>{livre.auteur}</p>
        <p className="resume">{livre.resume}</p>
        <Infos
          lignes={[
            ['Exemplaires', quantite],
            ['À retirer à', retrait.nom],
            ['Vient de', livre.mediatheque.nom],
            ['Catégorie', livre.categorie],
            ['Parution', livre.annee],
          ]}
        />
        <div className="boutons">
          <button type="button" aria-label={`QR code de retrait de ${livre.titre}`} onClick={onPresenter}>
            QR code de retrait
          </button>
          <button type="button" className="discret" aria-label={`Changer le lieu de retrait de ${livre.titre}`} onClick={onModifier}>
            Changer le lieu
          </button>
          <button type="button" className="discret danger" aria-label={`Annuler la réservation de ${livre.titre}`} onClick={onAnnuler}>
            Annuler
          </button>
        </div>
      </div>
    </li>
  );
}
