import type { DepotReservations } from '../../application/ports';
import type { Reservation } from '../../domain/reservation';

export class DepotReservationsEnMemoire implements DepotReservations {
  private readonly reservations: Reservation[];

  constructor(initiales: Reservation[] = []) {
    this.reservations = [...initiales];
  }

  async compterActives(usagerId: string) {
    return (await this.listerActives(usagerId)).length;
  }

  async compterExemplairesSortis(documentIds: string[]) {
    const totaux = new Map(documentIds.map((id) => [id, 0]));
    for (const r of this.reservations) {
      const total = totaux.get(r.documentId);
      if (total !== undefined && r.occupeStock) totaux.set(r.documentId, total + r.quantite);
    }
    return totaux;
  }

  async trouverParCode(codeRetrait: string) {
    return this.reservations.find((r) => r.codeRetrait === codeRetrait);
  }

  async listerActives(usagerId: string) {
    return this.reservations.filter((r) => r.usagerId === usagerId && r.active);
  }

  async enregistrer(reservation: Reservation) {
    const index = this.reservations.findIndex((r) => r.id === reservation.id);
    if (index === -1) this.reservations.push(reservation);
    else this.reservations[index] = reservation;
  }
}
