import { useState } from 'react';
import type { Retrait } from '../../shared/types';
import { api, useAction, useApi } from '../lib/api';
import { usePortail } from '../lib/portail';
import { pluriel } from '../lib/texte';
import { Couverture } from '../livres/Couverture';
import { Erreur } from '../ui/Erreur';
import { Infos } from '../ui/Infos';
import './FicheRetrait.css';

/** Ce que voit le bibliothécaire pour un code : quoi remettre, et le bouton qui confirme. */
export function FicheRetrait({ code }: { code: string }) {
  const { terminer } = usePortail();
  const { data, error, reload } = useApi<Retrait>(`/api/retraits/${code}`);
  const { lancer, enCours, erreur } = useAction();
  const [remise, setRemise] = useState<Retrait | null>(null);
  const fiche = remise ?? data;

  const confirmer = () =>
    lancer(async () => {
      try {
        setRemise(await api<Retrait>(`/api/retraits/${code}`, { method: 'POST' }));
      } catch (refus) {
        reload(); // le statut affiché n'était plus le bon
        throw refus;
      }
      terminer('Retrait confirmé.');
    });

  if (!fiche) return error && <Erreur message={error} onReessayer={reload} />;

  return (
    <section className="fiche-retrait" aria-label="Réservation trouvée">
      <Couverture livre={fiche.livre} />
      <div className="infos">
        <h2>{fiche.livre.titre}</h2>
        <p>{fiche.livre.auteur}</p>
        <Infos
          lignes={[
            ['À remettre', pluriel(fiche.quantite, 'exemplaire')],
            ['Lieu de retrait', fiche.retrait.nom],
          ]}
        />
        {erreur && <Erreur message={erreur} />}
        {error && !remise && <Erreur message={error} onReessayer={reload} />}
        {fiche.statut === 'active' && (
          <button type="button" disabled={enCours} onClick={confirmer}>
            Confirmer le retrait
          </button>
        )}
        {fiche.statut === 'retiree' && <p className="statut">Livres remis. Ce code ne peut plus servir.</p>}
        {fiche.statut === 'annulee' && <p className="statut alerte">Réservation annulée, ne rien remettre.</p>}
      </div>
    </section>
  );
}
