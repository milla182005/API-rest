import type { Catalogue, DepotReservations, Transaction } from './ports';

export type ResultatGestion = { ok: true } | { ok: false; raison: 'reservation-inconnue' | 'mediatheque-inconnue' };

/** Une réservation se gère si elle est active et appartient à l'usager. */
async function trouverActive(depot: DepotReservations, usagerId: string, reservationId: string) {
  return (await depot.listerActives(usagerId)).find((r) => r.id === reservationId);
}

export class AnnulerReservation {
  constructor(
    private readonly depot: DepotReservations,
    private readonly transaction: Transaction,
  ) {}

  executer(demande: { usagerId: string; reservationId: string }): Promise<ResultatGestion> {
    return this.transaction.executer(async () => {
      const reservation = await trouverActive(this.depot, demande.usagerId, demande.reservationId);
      if (!reservation) return { ok: false, raison: 'reservation-inconnue' };

      reservation.annuler();
      await this.depot.enregistrer(reservation);
      return { ok: true };
    });
  }
}

export class ChangerRetrait {
  constructor(
    private readonly depot: DepotReservations,
    private readonly catalogue: Catalogue,
    private readonly transaction: Transaction,
  ) {}

  executer(demande: { usagerId: string; reservationId: string; retraitId: string }): Promise<ResultatGestion> {
    return this.transaction.executer(async () => {
      const reservation = await trouverActive(this.depot, demande.usagerId, demande.reservationId);
      if (!reservation) return { ok: false, raison: 'reservation-inconnue' };

      const mediatheques = await this.catalogue.listerMediatheques();
      if (!mediatheques.some((m) => m.id === demande.retraitId)) return { ok: false, raison: 'mediatheque-inconnue' };

      reservation.changerRetrait(demande.retraitId);
      await this.depot.enregistrer(reservation);
      return { ok: true };
    });
  }
}
