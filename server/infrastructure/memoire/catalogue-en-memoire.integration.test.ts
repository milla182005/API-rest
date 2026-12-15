import { expect, it } from 'vitest';
import { CatalogueEnMemoire } from './catalogue-en-memoire';

const catalogue = new CatalogueEnMemoire();
const titres = async (criteres: Parameters<typeof catalogue.rechercher>[0]) =>
  (await catalogue.rechercher(criteres)).map((l) => l.titre);

it('cherche dans le titre et l’auteur, sans tenir compte des accents', async () => {
  expect(await titres({ texte: 'ecume' })).toEqual(['L’Écume des jours']);
  expect(await titres({ texte: 'ZOLA' })).toEqual(['Germinal']);
});

it('combine le texte, la catégorie et la médiathèque', async () => {
  expect(await titres({ texte: 'dumas', mediathequeId: 'halle' })).toEqual(['Les Trois Mousquetaires']);
  expect(await titres({ texte: 'dumas', categorie: 'Policier' })).toEqual([]);
  expect(await titres({ categorie: 'Jeunesse' })).toHaveLength(3);
});
