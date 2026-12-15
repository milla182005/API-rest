import { expect, it } from 'vitest';
import { contratDepotReservations } from '../contrats/depot-reservations';
import { DepotReservationsEnMemoire } from './depot-reservations-en-memoire';
import { TransactionEnMemoire } from './transaction-en-memoire';

contratDepotReservations('DepotReservationsEnMemoire', async (initiales) => new DepotReservationsEnMemoire(initiales));

it('la transaction exécute les travaux un par un, même si un échoue', async () => {
  const transaction = new TransactionEnMemoire();
  const ordre: string[] = [];
  const travail = (nom: string, echec = false) =>
    transaction.executer(async () => {
      ordre.push(`début ${nom}`);
      await new Promise((r) => setTimeout(r, 1));
      ordre.push(`fin ${nom}`);
      if (echec) throw new Error(nom);
    });

  const resultats = await Promise.allSettled([travail('a', true), travail('b')]);
  expect(ordre).toEqual(['début a', 'fin a', 'début b', 'fin b']);
  expect(resultats.map((r) => r.status)).toEqual(['rejected', 'fulfilled']);
});
