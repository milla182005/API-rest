import { CATEGORIES, type Mediatheque } from '../../shared/types';
import { Loupe } from '../ui/Icones';
import { TRIS } from './tris';
import type { Filtres } from './useFiltres';
import './BarreFiltres.css';

type Props = {
  filtres: Filtres;
  mediatheques: Mediatheque[];
  onChanger: (cle: keyof Filtres, valeur: string) => void;
};

export function BarreFiltres({ filtres, mediatheques, onChanger }: Props) {
  return (
    <section className="filtres" aria-label="Recherche et filtres">
      <div className="barre verre">
        <div className="champ-recherche">
          <label htmlFor="recherche" className="invisible">
            Titre ou auteur
          </label>
          <Loupe />
          <input
            id="recherche"
            type="search"
            autoComplete="off"
            placeholder="Titre ou auteur"
            value={filtres.q}
            onChange={(e) => onChanger('q', e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="mediatheque">Médiathèque</label>
          <select id="mediatheque" value={filtres.mediatheque} onChange={(e) => onChanger('mediatheque', e.target.value)}>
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
          <select id="tri" value={filtres.tri} onChange={(e) => onChanger('tri', e.target.value)}>
            {Object.entries(TRIS).map(([cle, { libelle }]) => (
              <option key={cle} value={cle}>
                {libelle}
              </option>
            ))}
          </select>
        </div>
      </div>
      <ul className="categories verre" aria-label="Catégories">
        {['', ...CATEGORIES].map((c) => (
          <li key={c}>
            <button type="button" className="nu" aria-pressed={filtres.categorie === c} onClick={() => onChanger('categorie', c)}>
              {c || 'Toutes'}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
