import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { CATEGORIES, type Livre, type LivreDisponible } from '../../shared/types';
import { DialogueReservation } from '../components/DialogueReservation';
import { Erreur } from '../components/Erreur';
import { Etagere, livreA } from '../components/Etagere';
import { useApi } from '../lib/api';
import { apparence } from '../lib/apparence';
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

  const [enAvant, setEnAvant] = useState({ id: '', position: 0 });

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

  // Le livre choisi reste le même si on trie ; s'il disparaît des résultats, on prend celui du milieu.
  function positionEnAvant(liste: Livre[]) {
    if (livreA(liste, enAvant.position)?.id === enAvant.id) return enAvant.position;
    const index = liste.findIndex((l) => l.id === enAvant.id);
    return index >= 0 ? index : Math.floor((liste.length - 1) / 2);
  }
  const position = livres ? positionEnAvant(livres) : 0;
  const livre = livres ? livreA(livres, position) : undefined;
  const choisirPosition = (p: number) => livres && setEnAvant({ id: livreA(livres, p)!.id, position: p });

  return (
    <>
      <h1 className="invisible">Catalogue</h1>
      {livre && <div className="ambiance" style={apparence(livre).style} aria-hidden="true" />}

      <section className="filtres" aria-label="Recherche et filtres">
        <div className="barre">
          <div className="champ-recherche">
            <label htmlFor="recherche" className="invisible">
              Titre ou auteur
            </label>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="8.5" cy="8.5" r="6.5" />
              <path d="m13.5 13.5 5 5" />
            </svg>
            <input
              id="recherche"
              type="search"
              autoComplete="off"
              placeholder="Titre ou auteur"
              value={q}
              onChange={(e) => changer('q', e.target.value, true)}
            />
          </div>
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
        <ul className="categories" aria-label="Catégories">
          {['', ...CATEGORIES].map((c) => (
            <li key={c}>
              <button type="button" aria-pressed={categorie === c} onClick={() => changer('categorie', c)}>
                {c || 'Toutes'}
              </button>
            </li>
          ))}
        </ul>
      </section>

      {error && <Erreur message={error} onReessayer={reload} />}

      {livres?.length === 0 && (
        <div className="vide">
          <p>Aucun livre ne correspond à ces critères.</p>
          <button type="button" className="discret" onClick={() => setParams({})}>
            Effacer les filtres
          </button>
        </div>
      )}

      {livres && livre && (
        <>
          {/* Nouvelle liste, nouvelle étagère : pas d'animation entre deux recherches */}
          <div className="vitrine">
            <Etagere
              key={livres.map((l) => l.id).join()}
              livres={livres}
              position={position}
              onChoisir={choisirPosition}
            />
            <button
              type="button"
              className="fleche"
              aria-label="Livre précédent"
              disabled={livres.length < 2}
              onClick={() => choisirPosition(position - 1)}
            >
              <svg width="22" height="14" viewBox="0 0 22 14" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M22 7H2M8 1 2 7l6 6" />
              </svg>
            </button>
            <button
              type="button"
              className="fleche"
              aria-label="Livre suivant"
              disabled={livres.length < 2}
              onClick={() => choisirPosition(position + 1)}
            >
              <svg width="22" height="14" viewBox="0 0 22 14" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M0 7h20M14 1l6 6-6 6" />
              </svg>
            </button>
          </div>

          <section className="en-avant" aria-label="Livre choisi">
            <div className="details">
              <div aria-live="polite">
                <h2>{livre.titre}</h2>
                <p className="auteur">
                  {livre.auteur}, {livre.annee}
                </p>
              </div>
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
              <p className="resume">{livre.resume}</p>
              <p className="doux">
                {livre.categorie}, à la médiathèque {livre.mediatheque.nom}
              </p>
            </div>
          </section>
        </>
      )}

      <p className="total" role="status">
        {livres && livres.length > 0 && `${livres.length} livre${livres.length > 1 ? 's' : ''}`}
      </p>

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
