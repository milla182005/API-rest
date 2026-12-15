// La règle de départ : cinq réservations actives au maximum, dans tout le réseau.
// Une réservation compte pour une, quel que soit son nombre d'exemplaires.
export const PLAFOND_RESERVATIONS = 5;

export function peutReserver(nombreActives: number): boolean {
  return nombreActives < PLAFOND_RESERVATIONS;
}
