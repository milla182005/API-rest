import type { Avis, LivreDisponible } from '../../shared/types';
import { exemplairesDisponibles } from '../domain/stock';
import type { Catalogue, CriteresRecherche, DepotNotes, DepotReservations } from './ports';

const SANS_AVIS: Avis = { moyenne: 0, nombre: 0, maNote: null };

/** Cherche dans le catalogue et indique ce qu'il reste à réserver et ce qu'on en pense. */
export class RechercherLivres {
  constructor(
    private readonly catalogue: Catalogue,
    private readonly depot: DepotReservations,
    private readonly notes: DepotNotes,
  ) {}

  async executer(criteres: CriteresRecherche, usagerId: string): Promise<LivreDisponible[]> {
    const livres = await this.catalogue.rechercher(criteres);
    const ids = livres.map((l) => l.id);
    const [sortis, avis] = await Promise.all([
      this.depot.compterExemplairesSortis(ids),
      this.notes.resumer(ids, usagerId),
    ]);
    return livres.map((livre) => ({
      ...livre,
      disponibles: exemplairesDisponibles(livre.exemplaires, sortis.get(livre.id) ?? 0),
      avis: avis.get(livre.id) ?? SANS_AVIS,
    }));
  }
}
