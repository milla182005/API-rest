import { describe, expect, it } from 'vitest';
import type { Catalogue, CriteresRecherche } from '../../application/ports';

/** Ce que tout catalogue doit respecter, rempli avec les livres de donnees.ts. */
export function contratCatalogue(nom: string, creer: () => Promise<Catalogue>) {
  describe(`${nom} respecte le contrat Catalogue`, () => {
    const titres = async (criteres: CriteresRecherche) => (await (await creer()).rechercher(criteres)).map((l) => l.titre);

    it.each([
      ['ecume', 'L’Écume des jours'],
      ["l'écume", 'L’Écume des jours'],
      ['ZOLA', 'Germinal'],
      ['monte cristo', 'Le Comte de Monte-Cristo'],
      ['dumas mousquetaires', 'Les Trois Mousquetaires'],
    ])('trouve « %s » sans tenir compte des accents, de la ponctuation ni de l’ordre', async (texte, titre) => {
      expect(await titres({ texte })).toEqual([titre]);
    });

    it('exige tous les mots, et combine avec la catégorie et la médiathèque', async () => {
      expect(await titres({ texte: 'zola mousquetaires' })).toEqual([]);
      expect(await titres({ texte: 'dumas', mediathequeId: 'halle' })).toEqual(['Les Trois Mousquetaires']);
      expect(await titres({ texte: 'dumas', categorie: 'Policier' })).toEqual([]);
      expect(await titres({ categorie: 'Jeunesse' })).toHaveLength(3);
    });

    it('trouve plusieurs livres par identifiant et ignore les absents', async () => {
      const livres = await (await creer()).trouverLivres(['l2', 'absent', 'l1', 'l2']);
      expect(livres.map((l) => l.id).sort()).toEqual(['l1', 'l2']);
    });
  });
}
