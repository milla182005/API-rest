import { useState } from 'react';
import type { LivreDisponible } from '../../shared/types';
import { api } from '../lib/api';
import { usePortail } from '../lib/portail';
import { ChoixRetrait, Dialogue } from './Dialogue';

export function DialogueReservation({ livre, onFermer }: { livre: LivreDisponible; onFermer: () => void }) {
  const { compte, mediatheques, terminer } = usePortail();
  const [retraitId, setRetraitId] = useState(compte.mediatheque.id);

  const [quantite, setQuantite] = useState(1);
  // Au moins 1 : s'il ne reste plus de place, c'est le serveur qui refuse et explique pourquoi.
  const maximum = Math.max(1, Math.min(livre.disponibles, compte.plafond - compte.placesPrises));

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
      <label htmlFor="quantite">Combien d’exemplaires ?</label>
      <select id="quantite" value={quantite} onChange={(e) => setQuantite(Number(e.target.value))}>
        {Array.from({ length: maximum }, (_, i) => (
          <option key={i + 1} value={i + 1}>
            {i + 1}
          </option>
        ))}
      </select>
      <p className="aide">
        {livre.disponibles} disponible{livre.disponibles > 1 ? 's' : ''}. Chaque exemplaire compte dans vos{' '}
        {compte.plafond} réservations.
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
