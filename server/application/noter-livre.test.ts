import { expect, it } from 'vitest';
import { CatalogueEnMemoire } from '../infrastructure/memoire/catalogue-en-memoire';
import { DepotNotesEnMemoire } from '../infrastructure/memoire/depot-notes-en-memoire';
import { NoterLivre } from './noter-livre';

it('remplace la note précédente du même usager et met la moyenne à jour', async () => {
  const depot = new DepotNotesEnMemoire([{ usagerId: 'sam', documentId: 'l6', etoiles: 2 }]);
  const noter = new NoterLivre(depot, new CatalogueEnMemoire());
  await noter.executer({ usagerId: 'lea', documentId: 'l6', etoiles: 1 });
  expect(await noter.executer({ usagerId: 'lea', documentId: 'l6', etoiles: 5 })).toEqual({ ok: true });

  const avis = await depot.resumer(['l6', 'l7'], 'lea');
  expect(avis.get('l6')).toEqual({ moyenne: 3.5, nombre: 2, maNote: 5 });
  expect(avis.get('l7')).toBeUndefined();
});

it('refuse une note hors de 1 à 5 ou un livre inconnu', async () => {
  const depot = new DepotNotesEnMemoire();
  const noter = new NoterLivre(depot, new CatalogueEnMemoire());
  for (const etoiles of [0, 6, 2.5, NaN]) {
    expect(await noter.executer({ usagerId: 'lea', documentId: 'l6', etoiles })).toEqual({ ok: false, raison: 'note-invalide' });
  }
  expect(await noter.executer({ usagerId: 'lea', documentId: 'absent', etoiles: 3 })).toEqual({ ok: false, raison: 'livre-inconnu' });
  expect((await depot.resumer(['l6', 'absent'], 'lea')).size).toBe(0);
});
