import { useState } from 'react';
import { Link } from 'react-router';
import type { MaReservation } from '../../shared/types';
import { usePortail, useTitre } from '../lib/portail';
import { CarteReservation } from '../reservations/CarteReservation';
import { DialogueAnnulation } from '../reservations/DialogueAnnulation';
import { DialogueQrCode } from '../reservations/DialogueQrCode';
import { DialogueRetrait } from '../reservations/DialogueRetrait';
import { Places } from '../reservations/Places';

type Ouverte = { action: 'presenter' | 'modifier' | 'annuler'; reservation: MaReservation };

export function ReservationsPage() {
  useTitre('Mes réservations');
  const { compte, recharger } = usePortail();
  const [ouverte, setOuverte] = useState<Ouverte | null>(null);
  const fermer = () => setOuverte(null);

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
          <CarteReservation
            key={r.id}
            reservation={r}
            onPresenter={() => setOuverte({ action: 'presenter', reservation: r })}
            onModifier={() => setOuverte({ action: 'modifier', reservation: r })}
            onAnnuler={() => setOuverte({ action: 'annuler', reservation: r })}
          />
        ))}
      </ul>

      {ouverte?.action === 'presenter' && (
        <DialogueQrCode
          reservation={ouverte.reservation}
          onFermer={() => {
            fermer();
            recharger(); // le guichet a pu confirmer le retrait entre-temps
          }}
        />
      )}
      {ouverte?.action === 'modifier' && <DialogueRetrait reservation={ouverte.reservation} onFermer={fermer} />}
      {ouverte?.action === 'annuler' && <DialogueAnnulation reservation={ouverte.reservation} onFermer={fermer} />}
    </div>
  );
}
