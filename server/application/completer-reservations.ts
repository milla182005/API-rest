import type { Livre, Mediatheque } from '../../shared/types';
import type { Reservation } from '../domain/reservation';
import type { Catalogue } from './ports';

export type ReservationComplete = { reservation: Reservation; livre: Livre; retrait: Mediatheque };

/** Une réservation ne connaît que des identifiants : on y joint le livre et le lieu de retrait. */
export async function completerReservations(catalogue: Catalogue, reservations: Reservation[]): Promise<ReservationComplete[]> {
  const [livres, mediatheques] = await Promise.all([
    catalogue.trouverLivres(reservations.map((r) => r.documentId)),
    catalogue.listerMediatheques(),
  ]);
  return reservations.map((reservation) => {
    const livre = livres.find((l) => l.id === reservation.documentId);
    const retrait = mediatheques.find((m) => m.id === reservation.retraitId);
    // Un livre ou un lieu réservé ne doit jamais être effacé : mieux vaut une panne claire qu'une page à moitié vide
    if (!livre || !retrait) throw new Error(`La réservation ${reservation.id} renvoie vers un livre ou une médiathèque qui n'existe plus.`);
    return { reservation, livre, retrait };
  });
}
