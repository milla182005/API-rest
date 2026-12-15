import { expect, it } from 'vitest';
import { afficherCode, lireCode } from './code-retrait';

it.each(['ABCDEFGH', 'abcd-efgh', ' ABCD EFGH ', 'http://localhost:5173/guichet/ABCDEFGH'])('lit le code dans « %s »', (saisie) => {
  expect(lireCode(saisie)).toBe('ABCDEFGH');
});

it('relit ce qu’il affiche', () => expect(lireCode(afficherCode('ABCDEFGH'))).toBe('ABCDEFGH'));
it('ne trouve rien dans une saisie vide', () => expect(lireCode('  ')).toBe(''));

it.each(['http://localhost:5173/guichet/ABCDEFGH/', 'http://localhost:5173/guichet/ABCDEFGH?source=qr'])('lit le code de %s', (adresse) =>
  expect(lireCode(adresse)).toBe('ABCDEFGH'),
);
