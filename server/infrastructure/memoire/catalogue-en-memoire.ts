import type { Catalogue, CriteresRecherche } from '../../application/ports';
import { livres, mediatheques } from './donnees';

/** « Émile » et « emile » doivent se trouver l'un l'autre, « L’ » et « L' » aussi. */
const normaliser = (texte: string) =>
  texte.normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/’/g, "'").toLowerCase().trim();

export class CatalogueEnMemoire implements Catalogue {
  async rechercher({ texte = '', categorie, mediathequeId }: CriteresRecherche) {
    const cherche = normaliser(texte);
    return livres.filter(
      (l) =>
        normaliser(`${l.titre} ${l.auteur}`).includes(cherche) &&
        (!categorie || l.categorie === categorie) &&
        (!mediathequeId || l.mediatheque.id === mediathequeId),
    );
  }

  async trouverLivre(id: string) {
    return livres.find((l) => l.id === id);
  }

  async listerMediatheques() {
    return mediatheques;
  }
}
