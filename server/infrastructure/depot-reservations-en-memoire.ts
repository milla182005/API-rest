import type { DepotReservations } from '../application/ports';
import type { Reservation } from '../domain/reservation';

const totalExemplaires = (reservations: Reservation[]) => reservations.reduce((total, r) => total + r.quantite, 0);

export class DepotReservationsEnMemoire implements DepotReservations {
  private readonly reservations: Reservation[];

  constructor(initiales: Reservation[] = []) {
    this.reservations = [...initiales];
  }

  async compterActives(usagerId: string) {
    return totalExemplaires(await this.listerActives(usagerId));
  }

  async compterExemplairesReserves(documentId: string) {
    return totalExemplaires(this.reservations.filter((r) => r.documentId === documentId && r.active));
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
