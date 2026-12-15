import { useState } from 'react';
import { Link } from 'react-router';
import type { LivreDisponible } from '../../shared/types';
import { useApi } from '../lib/api';
import { usePortail, useTitre } from '../lib/portail';
import { pluriel } from '../lib/texte';
import { useValeurPosee } from '../lib/useValeurPosee';
import { BarreFiltres } from '../livres/BarreFiltres';
import { Etagere, livreA } from '../livres/Etagere';
import { FicheLivre } from '../livres/FicheLivre';
import { apparence } from '../livres/apparence';
import { noterLivre } from '../livres/noterLivre';
import { TRIS } from '../livres/tris';
import { useFiltres, type Filtres } from '../livres/useFiltres';
import { DialogueReservation } from '../reservations/DialogueReservation';
import { Erreur } from '../ui/Erreur';
import './CataloguePage.css';

const AUCUN_CHOIX = { id: '', position: 0 };

export function CataloguePage() {
  useTitre('Catalogue');
  const { compte, mediatheques, recharger } = usePortail();
  const { filtres, changer, effacer } = useFiltres();
  const [enAvant, setEnAvant] = useState(AUCUN_CHOIX);
  const [aReserver, setAReserver] = useState<LivreDisponible | null>(null);

  const { categorie, mediatheque } = filtres;
  const criteres = new URLSearchParams({ q: useValeurPosee(filtres.q), categorie, mediatheque });
  const { data, error, reload } = useApi<LivreDisponible[]>(`/api/livres?${criteres}`);
  const livres = data && [...data].sort(TRIS[filtres.tri].comparer);

  const position = livres ? positionDe(livres, enAvant) : 0;
  const livre = livres ? livreA(livres, position) : undefined;
  const mettreEnAvant = (p: number) => livres && setEnAvant({ id: livreA(livres, p)!.id, position: p });

  const dejaReserves = compte.reservations
    .filter((r) => r.livre.id === livre?.id)
    .reduce((total, r) => total + r.quantite, 0);

  function filtrer(cle: keyof Filtres, valeur: string) {
    if (cle === 'tri') setEnAvant(AUCUN_CHOIX); // repartir du premier : le mieux noté, le plus récent…
    changer(cle, valeur);
  }

  return (
    <>
      <h1 className="invisible">Catalogue</h1>
      {livre && <div className="ambiance" style={apparence(livre).style} aria-hidden="true" />}
      <BarreFiltres filtres={filtres} mediatheques={mediatheques} onChanger={filtrer} />

      {error && <Erreur message={error} onReessayer={reload} />}

      {livres?.length === 0 && (
        <div className="vide">
          <p>Aucun livre ne correspond à ces critères.</p>
          <button type="button" className="discret" onClick={effacer}>
            Effacer les filtres
          </button>
        </div>
      )}

      {livres && livre && (
        <>
          {/* Nouvelle liste, nouvelle étagère : pas d'animation entre deux recherches */}
          <Etagere key={livres.map((l) => l.id).join()} livres={livres} position={position} onChoisir={mettreEnAvant} />
          <FicheLivre
            livre={livre}
            onNoter={async (etoiles) => {
              // Noter peut changer l'ordre : on reste sur ce livre, sauf si l'usager en choisit un autre avant la réponse
              mettreEnAvant(position);
              await noterLivre(livre.id, etoiles);
              reload();
            }}
            actions={
              <>
                <button
                  type="button"
                  aria-label={`Réserver ${livre.titre}`}
                  disabled={livre.disponibles === 0}
                  onClick={() => setAReserver(livre)}
                >
                  Réserver
                </button>
                {dejaReserves > 0 && <Link to="/reservations">Vous en avez réservé {dejaReserves}</Link>}
              </>
            }
          />
        </>
      )}

      <p className="total" role="status">
        {livres && livres.length > 0 && pluriel(livres.length, 'livre')}
      </p>

      {aReserver && (
        <DialogueReservation
          livre={livres?.find((l) => l.id === aReserver.id) ?? aReserver}
          onRefus={() => {
            reload(); // afficher le stock qui a motivé le refus
            recharger();
          }}
          onFermer={() => {
            setAReserver(null);
            reload(); // le stock a pu changer
          }}
        />
      )}
    </>
  );
}

/** Le livre choisi reste le même quand la liste change ; s'il n'y est plus, on prend le premier. */
function positionDe(livres: LivreDisponible[], choix: { id: string; position: number }) {
  if (livreA(livres, choix.position)?.id === choix.id) return choix.position;
  return Math.max(0, livres.findIndex((l) => l.id === choix.id));
}
