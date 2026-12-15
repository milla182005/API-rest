import type { LivreDisponible } from '../../shared/types';
import { exemplairesDisponibles } from '../domain/stock';
import type { Catalogue, CriteresRecherche, DepotReservations } from './ports';

/** Cherche dans le catalogue et indique ce qu'il reste à réserver. */
export class RechercherLivres {
  constructor(
    private readonly catalogue: Catalogue,
    private readonly depot: DepotReservations,
  ) {}

  async executer(criteres: CriteresRecherche): Promise<LivreDisponible[]> {
    const livres = await this.catalogue.rechercher(criteres);
    return Promise.all(
      livres.map(async (livre) => ({
        ...livre,
        disponibles: exemplairesDisponibles(livre.exemplaires, await this.depot.compterExemplairesReserves(livre.id)),
      })),
    );
  }
}
