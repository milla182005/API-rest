import { describe, expect, it } from 'vitest';
import type { DepotReservations, Transaction } from '../../application/ports';
import { reservationExemple } from '../memoire/reservation-exemple';

type Creer = () => Promise<{ transaction: Transaction; depot: DepotReservations }>;

/** Ce que toute transaction doit garantir, avec un dépôt vide au départ. */
export function contratTransaction(nom: string, creer: Creer) {
  describe(`${nom} respecte le contrat Transaction`, () => {
    it('ne laisse pas deux travaux simultanés compter la même chose', async () => {
      const { transaction, depot } = await creer();
      const reserverSiVide = () =>
        transaction.executer(async (d) => {
          const nombre = await d.compterActives('lea');
          await new Promise((r) => setTimeout(r, 5)); // laisse à l'autre le temps de s'intercaler
          if (nombre === 0) await d.enregistrer(reservationExemple('lea', 'l1', 'tilleuls'));
        });
      await Promise.all([reserverSiVide(), reserverSiVide()]);
      expect(await depot.compterActives('lea')).toBe(1);
    });

    it("n'enregistre rien si le travail échoue, et reste utilisable ensuite", async () => {
      const { transaction, depot } = await creer();
      const echec = transaction.executer(async (d) => {
        await d.enregistrer(reservationExemple('lea', 'l1', 'tilleuls'));
        throw new Error('panne');
      });
      await expect(echec).rejects.toThrow('panne');
      expect(await depot.compterActives('lea')).toBe(0);
      expect(await transaction.executer((d) => d.compterActives('lea'))).toBe(0);
    });
  });
}
