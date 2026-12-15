import { useState } from 'react';
import type { LivreDisponible } from '../../shared/types';
import { api } from '../lib/api';
import { usePortail } from '../lib/portail';
import { ChoixQuantite } from './ChoixQuantite';
import { ChoixRetrait, Dialogue } from './Dialogue';

export function DialogueReservation({ livre, onFermer }: { livre: LivreDisponible; onFermer: () => void }) {
  const { compte, mediatheques, terminer } = usePortail();
  const [retraitId, setRetraitId] = useState(compte.mediatheque.id);

  const [quantite, setQuantite] = useState(1);

  async function reserver() {
    await api('/api/reservations', { method: 'POST', body: JSON.stringify({ livreId: livre.id, retraitId, quantite }) });
    onFermer();
    const lieu = mediatheques.find((m) => m.id === retraitId)!.nom;
    terminer(
      quantite > 1
        ? `${quantite} exemplaires de « ${livre.titre} » sont réservés. Retrait : ${lieu}.`
        : `« ${livre.titre} » est réservé. Retrait : ${lieu}.`,
    );
  }

  return (
    <Dialogue titre={livre.titre} onFermer={onFermer} onValider={reserver} libelleValider="Réserver">
      <p>
        {livre.auteur}. Ce livre se trouve à la médiathèque {livre.mediatheque.nom}.
      </p>
      <ChoixQuantite valeur={quantite} maximum={livre.disponibles} onChange={setQuantite} />
      <ChoixRetrait
        mediatheques={mediatheques}
        procheId={compte.mediatheque.id}
        valeur={retraitId}
        onChange={setRetraitId}
      />
    </Dialogue>
  );
}
