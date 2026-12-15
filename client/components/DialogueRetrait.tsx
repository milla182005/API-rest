import { useState } from 'react';
import type { MaReservation } from '../../shared/types';
import { api } from '../lib/api';
import { usePortail } from '../lib/portail';
import { ChoixRetrait, Dialogue } from './Dialogue';

export function DialogueRetrait({ reservation, onFermer }: { reservation: MaReservation; onFermer: () => void }) {
  const { compte, mediatheques, terminer } = usePortail();
  const { id, livre, retrait } = reservation;
  const [retraitId, setRetraitId] = useState(retrait.id);

  async function enregistrer() {
    if (retraitId !== retrait.id) {
      await api(`/api/reservations/${id}`, { method: 'PATCH', body: JSON.stringify({ retraitId }) });
      terminer(`« ${livre.titre} » : retrait à ${mediatheques.find((m) => m.id === retraitId)!.nom}.`);
    }
    onFermer();
  }

  return (
    <Dialogue titre={livre.titre} onFermer={onFermer} onValider={enregistrer} libelleValider="Enregistrer">
      <p>{livre.auteur}</p>
      <ChoixRetrait
        mediatheques={mediatheques}
        procheId={compte.mediatheque.id}
        valeur={retraitId}
        onChange={setRetraitId}
      />
    </Dialogue>
  );
}
