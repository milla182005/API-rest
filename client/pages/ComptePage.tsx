import { Link } from 'react-router';
import { Places } from '../components/Places';
import { usePortail, useTitre } from '../lib/portail';

export function ComptePage() {
  useTitre('Mon compte');
  const { compte } = usePortail();

  return (
    <div className="colonne">
      <h1>Mon compte</h1>
      <dl className="fiche">
        <div>
          <dt>Prénom</dt>
          <dd>{compte.prenom}</dd>
        </div>
        <div>
          <dt>Médiathèque près de chez vous</dt>
          <dd>{compte.mediatheque.nom}</dd>
        </div>
      </dl>
      <h2>Réservations</h2>
      <Places compte={compte} />
      <Link to="/reservations">Voir mes réservations</Link>
    </div>
  );
}
