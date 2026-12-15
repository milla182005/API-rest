// La règle de départ : cinq réservations actives au maximum, dans tout le réseau.
export const PLAFOND_RESERVATIONS = 5;

export function peutReserver(nombreActives: number): boolean {
  return nombreActives < PLAFOND_RESERVATIONS;
}
