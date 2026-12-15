import { expect, it } from 'vitest';
import type { LivreDisponible } from '../../shared/types';
import { TRIS, TRI_PAR_DEFAUT } from './tris';

const livre = (titre: string, annee: number, moyenne: number, nombre: number) =>
  ({ titre, auteur: titre, annee, avis: { moyenne, nombre, maNote: null } }) as LivreDisponible;
const livres = [livre('Zazie', 1959, 4, 2), livre('Écume', 1947, 4, 9), livre('Dune', 1965, 4.5, 1)];
const trier = (tri: string) => [...livres].sort(TRIS[tri].comparer).map((l) => l.titre);

it('range les accents à leur place', () => expect(trier('titre')).toEqual(['Dune', 'Écume', 'Zazie']));
it('à note égale, préfère le livre le plus noté', () => expect(trier('note')).toEqual(['Dune', 'Écume', 'Zazie']));
it('range par année dans les deux sens', () => {
  expect(trier('recent')).toEqual(['Dune', 'Zazie', 'Écume']);
  expect(trier('ancien')).toEqual(['Écume', 'Zazie', 'Dune']);
});
it('a un tri par défaut qui existe', () => expect(TRIS).toHaveProperty(TRI_PAR_DEFAUT));
