import { expect, it } from 'vitest';
import { exemplairesDisponibles } from './stock';

it('retire les exemplaires sortis, sans jamais descendre sous zéro', () => {
  expect(exemplairesDisponibles(5, 2)).toBe(3);
  expect(exemplairesDisponibles(5, 5)).toBe(0);
  expect(exemplairesDisponibles(1, 3)).toBe(0); // un exemplaire perdu après avoir été réservé
});
