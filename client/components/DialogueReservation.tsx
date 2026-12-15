import { useState } from 'react';
import type { Livre } from '../../shared/types';
import { api } from '../lib/api';
import { usePortail } from '../lib/portail';
import { ChoixRetrait, Dialogue } from './Dialogue';

export function DialogueReservation({ livre, onFermer }: { livre: Livre; onFermer: () => void }) {
  const { compte, mediatheques, terminer } = usePortail();
  const [retraitId, setRetraitId] = useState(compte.mediatheque.id);

  async function reserver() {
    await api('/api/reservations', { method: 'POST', body: JSON.stringify({ livreId: livre.id, retraitId }) });
    onFermer();
    terminer(`« ${livre.titre} » est réservé. Retrait : ${mediatheques.find((m) => m.id === retraitId)!.nom}.`);
  }

  return (
    <Dialogue titre={livre.titre} onFermer={onFermer} onValider={reserver} libelleValider="Réserver">
      <p>
        {livre.auteur}. Ce livre se trouve à la médiathèque {livre.mediatheque.nom}.
      </p>
      <ChoixRetrait
        mediatheques={mediatheques}
        procheId={compte.mediatheque.id}
        valeur={retraitId}
        onChange={setRetraitId}
      />
    </Dialogue>
  );
}
