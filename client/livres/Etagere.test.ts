import { expect, it } from 'vitest';
import { estRepete } from './Etagere';

it.each([1, 2, 3, 24, 25])('avec %i livres, chacun est annoncé une seule fois', (nombre) => {
  const ecarts = Array.from({ length: 101 }, (_, i) => i - 50);
  expect(ecarts.filter((ecart) => !estRepete(ecart, nombre))).toHaveLength(nombre);
});
