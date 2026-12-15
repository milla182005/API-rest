import { NOTE_MAX } from '../../shared/types';

/** Une note est un nombre entier d'étoiles, de 1 à 5. */
export function noteValide(etoiles: number): boolean {
  return Number.isInteger(etoiles) && etoiles >= 1 && etoiles <= NOTE_MAX;
}
