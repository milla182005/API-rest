/** Un exemplaire réservé ou emporté n'est plus disponible ; une annulation le rend. */
export function exemplairesDisponibles(total: number, sortis: number): number {
  return Math.max(0, total - sortis);
}
