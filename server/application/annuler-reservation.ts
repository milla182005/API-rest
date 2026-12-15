import type { Transaction } from './ports';
import { trouverActive, type ResultatGestion } from './reservation-active';

export class AnnulerReservation {
  constructor(private readonly transaction: Transaction) {}

  executer(demande: { usagerId: string; reservationId: string }): Promise<ResultatGestion> {
    return this.transaction.executer(async (depot) => {
      const reservation = await trouverActive(depot, demande.usagerId, demande.reservationId);
      if (!reservation) return { ok: false, raison: 'reservation-inconnue' };

      reservation.annuler();
      await depot.enregistrer(reservation);
      return { ok: true };
    });
  }
}
