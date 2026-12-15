import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { CATEGORIES, type Livre, type LivreDisponible } from '../../shared/types';
import { Couverture } from '../components/Couverture';
import { DialogueReservation } from '../components/DialogueReservation';
import { Erreur } from '../components/Erreur';
import { useApi } from '../lib/api';
import { usePortail, useTitre } from '../lib/portail';

const TRIS: Record<string, { libelle: string; comparer: (a: Livre, b: Livre) => number }> = {
  titre: { libelle: 'Titre', comparer: (a, b) => a.titre.localeCompare(b.titre, 'fr') },
  auteur: { libelle: 'Auteur', comparer: (a, b) => a.auteur.localeCompare(b.auteur, 'fr') },
  recent: { libelle: 'Plus récents', comparer: (a, b) => b.annee - a.annee },
  ancien: { libelle: 'Plus anciens', comparer: (a, b) => a.annee - b.annee },
};

export function CataloguePage() {
  useTitre('Catalogue');
  const { compte, mediatheques } = usePortail();
  const [choisi, setChoisi] = useState<LivreDisponible | null>(null);

  // Les critères vivent dans l'URL : le bouton retour et le partage de lien fonctionnent.
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const categorie = params.get('categorie') ?? '';
  const mediatheque = params.get('mediatheque') ?? '';
  const triDemande = params.get('tri') ?? '';
  const tri = Object.hasOwn(TRIS, triDemande) ? triDemande : 'titre';

  function changer(cle: string, valeur: string, remplacer = false) {
    const apres = new URLSearchParams(params);
    if (valeur) apres.set(cle, valeur);
    else apres.delete(cle);
    setParams(apres, { replace: remplacer, preventScrollReset: true });
  }

  const { data, error, reload } = useApi<LivreDisponible[]>(`/api/livres?${new URLSearchParams({ q, categorie, mediatheque })}`);
  const livres = data && [...data].sort(TRIS[tri].comparer);
  const dejaReserves = (livreId: string) =>
    compte.reservations.filter((r) => r.livre.id === livreId).reduce((total, r) => total + r.quantite, 0);

  return (
    <>
      <section className="recherche">
        <h1>Trouver un livre</h1>
        <label htmlFor="recherche">Titre ou auteur</label>
        <input
          id="recherche"
          type="search"
          autoComplete="off"
          value={q}
          onChange={(e) => changer('q', e.target.value, true)}
        />
      </section>

      <div className="catalogue">
        <aside aria-label="Filtres">
          <h2 id="titre-categories">Catégories</h2>
          <ul className="categories" aria-labelledby="titre-categories">
            {['', ...CATEGORIES].map((c) => (
              <li key={c}>
                <button type="button" aria-pressed={categorie === c} onClick={() => changer('categorie', c)}>
                  {c || 'Toutes'}
                </button>
              </li>
            ))}
          </ul>
        </aside>

        <section aria-label="Résultats">
          <div className="barre">
            <p role="status">{livres && `${livres.length} livre${livres.length > 1 ? 's' : ''}`}</p>
            <div>
              <label htmlFor="mediatheque">Médiathèque</label>
              <select id="mediatheque" value={mediatheque} onChange={(e) => changer('mediatheque', e.target.value)}>
                <option value="">Toutes</option>
                {mediatheques.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.nom}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="tri">Trier par</label>
              <select id="tri" value={tri} onChange={(e) => changer('tri', e.target.value)}>
                {Object.entries(TRIS).map(([cle, { libelle }]) => (
                  <option key={cle} value={cle}>
                    {libelle}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {error && <Erreur message={error} onReessayer={reload} />}

          {livres?.length === 0 && (
            <div className="vide">
              <p>Aucun livre ne correspond à ces critères.</p>
              <button type="button" className="discret" onClick={() => setParams({})}>
                Effacer les filtres
              </button>
            </div>
          )}

          <ul className="livres">
            {livres?.map((livre) => (
              <li key={livre.id}>
                <Couverture livre={livre} />
                <div className="infos">
                  <h3>{livre.titre}</h3>
                  <p>
                    {livre.auteur}, {livre.annee}
                  </p>
                  <p className="resume">{livre.resume}</p>
                  <p className="doux">
                    {livre.categorie}, à la médiathèque {livre.mediatheque.nom}
                  </p>
                  <p className={livre.disponibles > 0 ? 'stock' : 'stock epuise'}>
                    {livre.disponibles > 0
                      ? `${livre.disponibles} disponible${livre.disponibles > 1 ? 's' : ''} sur ${livre.exemplaires}`
                      : 'Aucun exemplaire disponible'}
                  </p>
                  <div className="boutons">
                    <button
                      type="button"
                      aria-label={`Réserver ${livre.titre}`}
                      disabled={livre.disponibles === 0}
                      onClick={() => setChoisi(livre)}
                    >
                      Réserver
                    </button>
                    {dejaReserves(livre.id) > 0 && (
                      <Link to="/reservations">Vous en avez réservé {dejaReserves(livre.id)}</Link>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {choisi && (
        <DialogueReservation
          livre={choisi}
          onFermer={() => {
            setChoisi(null);
            reload(); // le stock a pu changer
          }}
        />
      )}
    </>
  );
}
