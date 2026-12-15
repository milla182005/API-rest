import { describe, expect, it } from 'vitest';
import type { DepotNotes, Note } from '../../application/ports';

/** Ce que tout dépôt de notes doit respecter. */
export function contratDepotNotes(nom: string, creer: (initiales: Note[]) => Promise<DepotNotes>) {
  describe(`${nom} respecte le contrat DepotNotes`, () => {
    it('garde une seule note par usager et par livre, la dernière', async () => {
      const depot = await creer([
        { usagerId: 'sam', documentId: 'l1', etoiles: 2 },
        { usagerId: 'lea', documentId: 'l1', etoiles: 1 },
      ]);
      await depot.enregistrer({ usagerId: 'lea', documentId: 'l1', etoiles: 5 });

      const avis = await depot.resumer(['l1', 'l2'], 'lea');
      expect(avis.get('l1')).toEqual({ moyenne: 3.5, nombre: 2, maNote: 5 });
      expect(avis.has('l2')).toBe(false);
      expect((await depot.resumer(['l1'], 'zoe')).get('l1')?.maNote).toBeNull();
    });
  });
}
