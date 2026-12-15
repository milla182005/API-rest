import { expect, it } from 'vitest';
import { peutReserver } from './limite-reservations';

it('laisse prendre la cinquième place, pas une sixième', () => {
  expect(peutReserver(4)).toBe(true);
  expect(peutReserver(5)).toBe(false);
});
