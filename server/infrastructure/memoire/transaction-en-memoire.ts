import type { DepotReservations, Transaction } from '../../application/ports';
import type { DepotReservationsEnMemoire } from './depot-reservations-en-memoire';

/** File d'attente : chaque travail attend la fin du précédent. Il agit sur une copie, abandonnée s'il échoue. */
export class TransactionEnMemoire implements Transaction {
  private file: Promise<unknown> = Promise.resolve();

  constructor(private readonly depot: DepotReservationsEnMemoire) {}

  executer<T>(travail: (depot: DepotReservations) => Promise<T>): Promise<T> {
    const resultat = this.file.then(async () => {
      const copie = this.depot.copier();
      const valeur = await travail(copie);
      this.depot.remplacerPar(copie);
      return valeur;
    });
    this.file = resultat.catch(() => {});
    return resultat;
  }
}
