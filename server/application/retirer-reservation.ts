import type { Reservation } from '../domain/reservation';
import type { DepotReservations, Transaction } from './ports';

export type ResultatRetrait =
  | { ok: true; reservation: Reservation }
  | { ok: false; raison: 'code-inconnu' | 'deja-retiree' | 'annulee' };

/** Au guichet : le code présenté par l'usager valide la remise des livres, une seule fois. */
export class RetirerReservation {
  constructor(
    private readonly depot: DepotReservations,
    private readonly transaction: Transaction,
  ) {}

  executer(code: string): Promise<ResultatRetrait> {
    return this.transaction.executer(async () => {
      const reservation = await this.depot.trouverParCode(code);
      if (!reservation) return { ok: false, raison: 'code-inconnu' };
      if (reservation.statut === 'retiree') return { ok: false, raison: 'deja-retiree' };
      if (reservation.statut === 'annulee') return { ok: false, raison: 'annulee' };

      reservation.retirer();
      await this.depot.enregistrer(reservation);
      return { ok: true, reservation };
    });
  }
}
