import { NOTE_MAX, type LivreDisponible } from '../../shared/types';
import { useAction } from '../lib/api';
import { Erreur } from '../ui/Erreur';
import { Etoiles } from '../ui/Etoiles';

/** Note moyenne du livre ; cliquer sur une étoile donne ou change sa propre note. */
export function AvisLivre({ livre, onNoter }: { livre: LivreDisponible; onNoter: (etoiles: number) => Promise<void> }) {
  const { moyenne, nombre, maNote } = livre.avis;
  const { lancer, erreur } = useAction();

  return (
    <div className="avis">
      <Etoiles maximum={NOTE_MAX} valeur={moyenne} choix={maNote} onChoisir={(etoiles) => lancer(() => onNoter(etoiles))} />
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
