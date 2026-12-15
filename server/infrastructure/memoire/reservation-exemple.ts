import { Reservation, type StatutReservation } from '../../domain/reservation';

/** Une réservation déjà enregistrée, dans le statut voulu. Pour les fausses données et les tests. */
export const reservationExemple = (
  usagerId: string,
  documentId: string,
  retraitId: string,
  quantite = 1,
  statut: StatutReservation = 'active',
) => Reservation.restaurer({ ...Reservation.creer({ usagerId, documentId, retraitId, quantite }).etat, statut });
