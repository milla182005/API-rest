import { expect, it } from 'vitest';
import { pluriel } from './texte';

it.each([
  [0, '0 livre'],
  [1, '1 livre'],
  [2, '2 livres'],
])('accorde %s', (n, attendu) => expect(pluriel(n, 'livre')).toBe(attendu));
