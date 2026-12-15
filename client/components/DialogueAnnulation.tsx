import type { MaReservation } from '../../shared/types';
import { api } from '../lib/api';
import { usePortail } from '../lib/portail';
import { Dialogue } from './Dialogue';

export function DialogueAnnulation({ reservation, onFermer }: { reservation: MaReservation; onFermer: () => void }) {
  const { terminer } = usePortail();
  const { id, livre, quantite } = reservation;

  async function annuler() {
    await api(`/api/reservations/${id}`, { method: 'DELETE' });
    onFermer();
    terminer(`La réservation de « ${livre.titre} » est annulée.`);
  }

  return (
    <Dialogue
      titre="Annuler cette réservation ?"
      onFermer={onFermer}
      onValider={annuler}
      libelleValider="Annuler la réservation"
      danger
    >
      <p>
        {quantite > 1
          ? `Les ${quantite} exemplaires de « ${livre.titre} » ne vous seront plus réservés et ${quantite} places seront libérées.`
          : `« ${livre.titre} » ne vous sera plus réservé et la place sera libérée.`}
      </p>
    </Dialogue>
  );
}
