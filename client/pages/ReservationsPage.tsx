import { useState } from 'react';
import { Link } from 'react-router';
import type { MaReservation } from '../../shared/types';
import { Couverture } from '../components/Couverture';
import { DialogueAnnulation } from '../components/DialogueAnnulation';
import { DialogueRetrait } from '../components/DialogueRetrait';
import { Places } from '../components/Places';
import { usePortail, useTitre } from '../lib/portail';

export function ReservationsPage() {
  useTitre('Mes réservations');
  const { compte } = usePortail();
  const [aModifier, setAModifier] = useState<MaReservation | null>(null);
  const [aAnnuler, setAAnnuler] = useState<MaReservation | null>(null);

  return (
    <div className="colonne">
      <h1>Mes réservations</h1>
      <Places compte={compte} />

      {compte.reservations.length === 0 && (
        <div className="vide">
          <p>Vous n’avez aucune réservation en cours.</p>
          <Link to="/">Chercher un livre</Link>
        </div>
      )}

      <ul className="reservations">
        {compte.reservations.map((r) => (
          <li key={r.id}>
            <Couverture livre={r.livre} />
            <div className="infos">
              <h2>{r.livre.titre}</h2>
              <p>{r.livre.auteur}</p>
              <p className="resume">{r.livre.resume}</p>
              <dl>
                <div>
                  <dt>Exemplaires</dt>
                  <dd>{r.quantite}</dd>
                </div>
                <div>
                  <dt>À retirer à</dt>
                  <dd>{r.retrait.nom}</dd>
                </div>
                <div>
                  <dt>Vient de</dt>
                  <dd>{r.livre.mediatheque.nom}</dd>
                </div>
                <div>
                  <dt>Catégorie</dt>
                  <dd>{r.livre.categorie}</dd>
                </div>
                <div>
                  <dt>Parution</dt>
                  <dd>{r.livre.annee}</dd>
                </div>
              </dl>
              <div className="boutons">
                <button
                  type="button"
                  className="discret"
                  aria-label={`Changer le lieu de retrait de ${r.livre.titre}`}
                  onClick={() => setAModifier(r)}
                >
                  Changer le lieu
                </button>
                <button
                  type="button"
                  className="discret danger"
                  aria-label={`Annuler la réservation de ${r.livre.titre}`}
                  onClick={() => setAAnnuler(r)}
                >
                  Annuler
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      {aModifier && <DialogueRetrait reservation={aModifier} onFermer={() => setAModifier(null)} />}
      {aAnnuler && <DialogueAnnulation reservation={aAnnuler} onFermer={() => setAAnnuler(null)} />}
    </div>
  );
}
