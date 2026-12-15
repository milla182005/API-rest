import { beforeEach, describe, expect, it } from 'vitest';
import type { DepotReservations } from '../../application/ports';
import type { Reservation } from '../../domain/reservation';
import { reservationExemple } from '../memoire/reservation-exemple';

/**
 * Ce que tout dépôt de réservations doit respecter. Un futur dépôt PostgreSQL passera les mêmes tests :
 * c'est ce qui prouve qu'il peut remplacer celui en mémoire.
 */
export function contratDepotReservations(nom: string, creer: (initiales: Reservation[]) => Promise<DepotReservations>) {
  describe(`${nom} respecte le contrat DepotReservations`, () => {
    const active = reservationExemple('lea', 'l1', 'tilleuls', 2);
    let depot: DepotReservations;

    beforeEach(async () => {
      depot = await creer([
        active,
        reservationExemple('lea', 'l1', 'tilleuls', 1, 'retiree'),
        reservationExemple('lea', 'l1', 'tilleuls', 4, 'annulee'),
        reservationExemple('sam', 'l1', 'gare', 1),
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

    it('ne voit une modification qu’une fois enregistrée', async () => {
      const lue = (await depot.trouverParCode(active.codeRetrait))!;
      lue.changerRetrait('gare');
      expect((await depot.trouverParCode(active.codeRetrait))?.retraitId).toBe('tilleuls');

      await depot.enregistrer(lue);
      expect((await depot.trouverParCode(active.codeRetrait))?.etat).toEqual({ ...active.etat, retraitId: 'gare' });
    });

    it('ajoute une nouvelle réservation, met à jour une existante sans la doubler', async () => {
      const nouvelle = reservationExemple('lea', 'l2', 'tilleuls');
      await depot.enregistrer(nouvelle);
      expect(await depot.compterActives('lea')).toBe(2);

      nouvelle.annuler();
      await depot.enregistrer(nouvelle);
      expect(await depot.compterActives('lea')).toBe(1);
      expect((await depot.trouverParCode(nouvelle.codeRetrait))?.statut).toBe('annulee');
    });
  });
}
