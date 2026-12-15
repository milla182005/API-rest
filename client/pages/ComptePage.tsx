import { Link } from 'react-router';
import { usePortail, useTitre } from '../lib/portail';
import { Places } from '../reservations/Places';
import { Infos } from '../ui/Infos';
import './ComptePage.css';

export function ComptePage() {
  useTitre('Mon compte');
  const { compte } = usePortail();

  return (
    <div className="colonne">
      <h1>Mon compte</h1>
      <Infos
        className="fiche"
        lignes={[
          ['Prénom', compte.prenom],
          ['Médiathèque près de chez vous', compte.mediatheque.nom],
        ]}
      />
      <h2>Réservations</h2>
      <Places compte={compte} />
      <Link to="/reservations">Voir mes réservations</Link>
    </div>
  );
}
