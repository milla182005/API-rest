import type { Catalogue, CriteresRecherche } from '../../application/ports';
import { livres, mediatheques } from './donnees';

/** Les mots d'un texte, sans accents ni ponctuation : « Monte-Cristo » et « monte cristo » se trouvent l'un l'autre. */
const mots = (texte: string) =>
  texte.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/œ/g, 'oe').match(/[\p{L}\p{N}]+/gu) ?? [];

export class CatalogueEnMemoire implements Catalogue {
  async rechercher({ texte = '', categorie, mediathequeId }: CriteresRecherche) {
    const cherches = mots(texte);
    const contient = (livre: string) => cherches.every((mot) => livre.includes(mot));
    return livres.filter(
      (l) =>
        contient(mots(`${l.titre} ${l.auteur}`).join(' ')) &&
        (!categorie || l.categorie === categorie) &&
        (!mediathequeId || l.mediatheque.id === mediathequeId),
    );
  }

  async trouverLivre(id: string) {
    return livres.find((l) => l.id === id);
  }

  async trouverLivres(ids: string[]) {
    return livres.filter((l) => ids.includes(l.id));
  }

  async listerMediatheques() {
    return mediatheques;
  }
}
