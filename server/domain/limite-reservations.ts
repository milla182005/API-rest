// La règle de départ : cinq réservations actives au maximum, dans tout le réseau.
// Chaque exemplaire réservé compte pour une.
export const PLAFOND_RESERVATIONS = 5;

export function peutReserver(nombreActives: number, quantite = 1): boolean {
  return nombreActives + quantite <= PLAFOND_RESERVATIONS;
}
