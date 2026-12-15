/** Un exemplaire réservé n'est plus disponible ; une annulation le rend. */
export function exemplairesDisponibles(total: number, reserves: number): number {
  return Math.max(0, total - reserves);
}
