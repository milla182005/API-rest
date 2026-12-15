import type { DepotReservations } from './ports';

export type ResultatGestion = { ok: true } | { ok: false; raison: 'reservation-inconnue' | 'mediatheque-inconnue' };

/** Une réservation se gère si elle est active et appartient à l'usager. */
export async function trouverActive(depot: DepotReservations, usagerId: string, reservationId: string) {
  return (await depot.listerActives(usagerId)).find((r) => r.id === reservationId);
}
