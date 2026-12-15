import { useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router';
import type { Retrait } from '../../shared/types';
import { Couverture } from '../components/Couverture';
import { api, useApi } from '../lib/api';
import { lireCode } from '../lib/code-retrait';
import { usePortail, useTitre } from '../lib/portail';

export function GuichetPage() {
  useTitre('Guichet');
  const { code } = useParams();
  const naviguer = useNavigate();
  const [saisie, setSaisie] = useState('');

  function chercher(e: FormEvent) {
    e.preventDefault();
    const lu = lireCode(saisie);
    if (!lu) return;
    setSaisie('');
    naviguer(`/guichet/${lu}`);
  }

  return (
    <div className="colonne">
      <h1>Guichet</h1>
      <form className="saisie-code" onSubmit={chercher}>
        <div>
          <label htmlFor="code">Code de retrait, tapé ou scanné</label>
          <input
            id="code"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            autoFocus={!code}
            value={saisie}
            onChange={(e) => setSaisie(e.target.value)}
          />
        </div>
        <button type="submit">Chercher</button>
      </form>
      {code && <FicheRetrait key={code} code={lireCode(code)} />}
    </div>
  );
}

function FicheRetrait({ code }: { code: string }) {
  const { terminer } = usePortail();
  const { data, error, reload } = useApi<Retrait>(`/api/retraits/${code}`);
  const [refus, setRefus] = useState<string | null>(null);
  const [envoi, setEnvoi] = useState(false);

  async function confirmer() {
    setEnvoi(true);
    setRefus(null);
    try {
      await api(`/api/retraits/${code}`, { method: 'POST' });
      terminer('Retrait confirmé.');
    } catch (err) {
      setRefus((err as Error).message);
    }
    setEnvoi(false);
    reload();
  }

  if (!data) return error && <p className="refus" role="alert">{error}</p>;

  return (
    <section className="fiche-retrait" aria-label="Réservation trouvée">
      <Couverture livre={data.livre} />
      <div className="infos">
        <h2>{data.livre.titre}</h2>
        <p>{data.livre.auteur}</p>
        <dl>
          <div>
            <dt>À remettre</dt>
            <dd>
              {data.quantite} exemplaire{data.quantite > 1 ? 's' : ''}
            </dd>
          </div>
          <div>
            <dt>Lieu de retrait</dt>
            <dd>{data.retrait.nom}</dd>
          </div>
        </dl>
        {refus && (
          <p className="refus" role="alert">
            {refus}
          </p>
        )}
        {data.statut === 'active' && (
          <button type="button" disabled={envoi} onClick={confirmer}>
            Confirmer le retrait
          </button>
        )}
        {data.statut === 'retiree' && <p className="stock">Livres remis. Ce code ne peut plus servir.</p>}
        {data.statut === 'annulee' && <p className="stock epuise">Réservation annulée, ne rien remettre.</p>}
      </div>
    </section>
  );
}
