import type { DepotReservations } from '../../application/ports';
import { Reservation, type EtatReservation } from '../../domain/reservation';

/** Range des copies, comme le ferait une base : modifier une réservation sans l'enregistrer ne change rien ici. */
export class DepotReservationsEnMemoire implements DepotReservations {
  private etats = new Map<string, EtatReservation>();

  constructor(initiales: Reservation[] = []) {
    initiales.forEach((r) => this.etats.set(r.id, r.etat));
  }

  async compterActives(usagerId: string) {
    return (await this.listerActives(usagerId)).length;
  }

  async compterExemplairesSortis(documentIds: string[]) {
    const totaux = new Map(documentIds.map((id) => [id, 0]));
    for (const r of this.toutes()) {
      const total = totaux.get(r.documentId);
      if (total !== undefined && r.occupeStock) totaux.set(r.documentId, total + r.quantite);
    }
    return totaux;
  }

  async trouverParCode(codeRetrait: string) {
    return this.toutes().find((r) => r.codeRetrait === codeRetrait);
  }

  async listerActives(usagerId: string) {
    return this.toutes().filter((r) => r.usagerId === usagerId && r.active);
  }

  async enregistrer(reservation: Reservation) {
    this.etats.set(reservation.id, reservation.etat);
  }

  /** Pour TransactionEnMemoire : travailler sur une copie, puis la garder si tout s'est bien passé. */
  copier() {
    return new DepotReservationsEnMemoire(this.toutes());
  }

  remplacerPar(copie: DepotReservationsEnMemoire) {
    this.etats = copie.etats;
  }

  private toutes() {
    return [...this.etats.values()].map((etat) => Reservation.restaurer(etat));
  }
}
