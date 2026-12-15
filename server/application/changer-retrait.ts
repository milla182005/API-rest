import type { Catalogue, Transaction } from './ports';
import { trouverActive, type ResultatGestion } from './reservation-active';

export class ChangerRetrait {
  constructor(
    private readonly catalogue: Catalogue,
    private readonly transaction: Transaction,
  ) {}

  executer(demande: { usagerId: string; reservationId: string; retraitId: string }): Promise<ResultatGestion> {
    return this.transaction.executer(async (depot) => {
      const reservation = await trouverActive(depot, demande.usagerId, demande.reservationId);
      if (!reservation) return { ok: false, raison: 'reservation-inconnue' };

      const mediatheques = await this.catalogue.listerMediatheques();
      if (!mediatheques.some((m) => m.id === demande.retraitId)) return { ok: false, raison: 'mediatheque-inconnue' };

      reservation.changerRetrait(demande.retraitId);
      await depot.enregistrer(reservation);
      return { ok: true };
    });
  }
}
