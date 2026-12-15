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

  async function confirmer() {
    await lancer(async () => {
      await api(`/api/retraits/${code}`, { method: 'POST' });
      terminer('Retrait confirmé.');
    });
    reload(); // même refusé, le statut affiché doit être le bon
  }

  if (!data) return error && <Erreur message={error} />;

  return (
    <section className="fiche-retrait" aria-label="Réservation trouvée">
      <Couverture livre={data.livre} />
      <div className="infos">
        <h2>{data.livre.titre}</h2>
        <p>{data.livre.auteur}</p>
        <Infos
          lignes={[
            ['À remettre', pluriel(data.quantite, 'exemplaire')],
            ['Lieu de retrait', data.retrait.nom],
          ]}
        />
        {erreur && <Erreur message={erreur} />}
        {data.statut === 'active' && (
          <button type="button" disabled={enCours} onClick={confirmer}>
            Confirmer le retrait
          </button>
        )}
        {data.statut === 'retiree' && <p className="statut">Livres remis. Ce code ne peut plus servir.</p>}
        {data.statut === 'annulee' && <p className="statut alerte">Réservation annulée, ne rien remettre.</p>}
      </div>
    </section>
  );
}
