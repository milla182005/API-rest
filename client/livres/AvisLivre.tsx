import { NOTE_MAX, type LivreDisponible } from '../../shared/types';
import { api, useAction } from '../lib/api';
import { Erreur } from '../ui/Erreur';
import { Etoiles } from '../ui/Etoiles';

/** Note moyenne du livre ; cliquer sur une étoile donne ou change sa propre note. */
export function AvisLivre({ livre, onNote }: { livre: LivreDisponible; onNote: () => void }) {
  const { moyenne, nombre, maNote } = livre.avis;
  const { lancer, erreur } = useAction();

  const noter = (etoiles: number) =>
    lancer(async () => {
      await api(`/api/livres/${livre.id}/note`, { method: 'PUT', body: JSON.stringify({ etoiles }) });
      onNote();
    });

  return (
    <div className="avis">
      <Etoiles maximum={NOTE_MAX} valeur={moyenne} choix={maNote} onChoisir={noter} />
      <p>
        {nombre > 0 ? (
          <>
            <strong>{moyenne.toLocaleString('fr', { maximumFractionDigits: 1 })}</strong> sur {NOTE_MAX}, {nombre} avis
          </>
        ) : (
          'Pas encore d’avis'
        )}
        {maNote !== null && `, dont le vôtre : ${maNote}`}
      </p>
      {erreur && <Erreur message={erreur} />}
    </div>
  );
}
