import { beforeEach, describe, expect, it } from 'vitest';
import type { DepotReservations } from '../../application/ports';
import { Reservation } from '../../domain/reservation';

/**
 * Ce que tout dépôt de réservations doit respecter. Un futur dépôt PostgreSQL passera les mêmes tests :
 * c'est ce qui prouve qu'il peut remplacer celui en mémoire.
 */
export function contratDepotReservations(nom: string, creer: (initiales: Reservation[]) => Promise<DepotReservations>) {
  describe(`${nom} respecte le contrat DepotReservations`, () => {
    const active = new Reservation('lea', 'l1', 'tilleuls', 2);
    let depot: DepotReservations;

    beforeEach(async () => {
      depot = await creer([
        active,
        new Reservation('lea', 'l1', 'tilleuls', 1, 'retiree'),
        new Reservation('lea', 'l1', 'tilleuls', 4, 'annulee'),
        new Reservation('sam', 'l1', 'gare', 1),
      ]);
    });

    it('ne compte que les réservations actives de cet usager', async () => {
      expect(await depot.compterActives('lea')).toBe(1);
      expect((await depot.listerActives('lea')).map((r) => r.id)).toEqual([active.id]);
      expect(await depot.compterActives('inconnu')).toBe(0);
    });

    it('compte les exemplaires réservés et emportés de tous, pas les annulés', async () => {
      const sortis = await depot.compterExemplairesSortis(['l1', 'l2']);
      expect(sortis.get('l1')).toBe(4);
      expect(sortis.get('l2') ?? 0).toBe(0);
    });

    it('retrouve une réservation par son code, quel que soit son statut', async () => {
      expect((await depot.trouverParCode(active.codeRetrait))?.id).toBe(active.id);
      expect(await depot.trouverParCode('ABCDEFGH')).toBeUndefined();
    });

    it('ajoute une nouvelle réservation, met à jour une existante sans la doubler', async () => {
      const nouvelle = new Reservation('lea', 'l2', 'tilleuls');
      await depot.enregistrer(nouvelle);
      expect(await depot.compterActives('lea')).toBe(2);

      nouvelle.annuler();
      await depot.enregistrer(nouvelle);
      expect(await depot.compterActives('lea')).toBe(1);
      expect((await depot.trouverParCode(nouvelle.codeRetrait))?.statut).toBe('annulee');
    });
  });
}
