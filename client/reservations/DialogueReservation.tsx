import { useState } from 'react';
import type { LivreDisponible } from '../../shared/types';
import { api } from '../lib/api';
import { usePortail } from '../lib/portail';
import { pluriel } from '../lib/texte';
import { Compteur } from '../ui/Compteur';
import { Dialogue } from '../ui/Dialogue';
import { ChoixRetrait } from './ChoixRetrait';

type Props = { livre: LivreDisponible; onFermer: () => void; onRefus: () => void };

export function DialogueReservation({ livre, onFermer, onRefus }: Props) {
  const { compte, mediatheques, terminer } = usePortail();
  const [retraitId, setRetraitId] = useState(compte.mediatheque.id);
  const [voulue, setVoulue] = useState(1);
  const quantite = Math.max(1, Math.min(voulue, livre.disponibles)); // le stock peut baisser pendant que la fenêtre est ouverte

  async function reserver() {
    try {
      await api('/api/reservations', { method: 'POST', body: JSON.stringify({ livreId: livre.id, retraitId, quantite }) });
    } catch (refus) {
      onRefus();
      throw refus; // affiché par Dialogue
    }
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
      <Compteur
        libelle="Exemplaires"
        aide={pluriel(livre.disponibles, 'disponible')}
        valeur={quantite}
        maximum={livre.disponibles}
        onChange={setVoulue}
      />
      <ChoixRetrait valeur={retraitId} onChange={setRetraitId} />
    </Dialogue>
  );
}
