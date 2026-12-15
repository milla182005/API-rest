import type { Transaction } from '../../application/ports';

/** File d'attente : chaque travail attend la fin du précédent, même si celui-ci a échoué. */
export class TransactionEnMemoire implements Transaction {
  private file: Promise<unknown> = Promise.resolve();

  executer<T>(travail: () => Promise<T>): Promise<T> {
    const resultat = this.file.then(travail);
    this.file = resultat.catch(() => {});
    return resultat;
  }
}
