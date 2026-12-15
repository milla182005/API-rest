import { describe, expect, it } from 'vitest';
import { creerJournal, requeteEnCours } from './journal';

type Options = Parameters<typeof creerJournal>[0];
function journalTest(options?: Options) {
  const lignes: string[] = [];
  return { lignes, journal: creerJournal({ ...options, ecrire: (l) => lignes.push(l) }) };
}

describe('journal', () => {
  it("n'écrit que les niveaux demandés", () => {
    const { lignes, journal } = journalTest({ niveau: 'warn' });
    journal.debug('a');
    journal.info('b');
    journal.warn('c');
    journal.error('d');
    expect(lignes).toHaveLength(2);

    const muet = journalTest({ niveau: 'silent' });
    muet.journal.error('e');
    expect(muet.lignes).toEqual([]);
  });

  it('se lit sur une ligne, sans les détails vides', () => {
    const { lignes, journal } = journalTest();
    journal.info('réservation : ok', { documentId: 'l6', reste: undefined, page: 'deux mots' });
    expect(lignes[0]).toMatch(/INFO {2}réservation : ok documentId=l6 page="deux mots"$/);
  });

  it('écrit une valeur reçue sans la laisser imiter une autre ligne', () => {
    const { lignes, journal } = journalTest();
    journal.info('note', { documentId: 'l1\n12:00:00 ERROR faux' });
    expect(lignes[0]).not.toContain('\n');
  });

  it('en JSON, garde la pile des erreurs et un objet par ligne', () => {
    const { lignes, journal } = journalTest({ format: 'json' });
    journal.error('panne', { erreur: new Error('base coupée'), niveau: 'imposteur' });
    const ligne = JSON.parse(lignes[0]);
    expect(ligne).toMatchObject({ niveau: 'error', evenement: 'panne', erreur: { message: 'base coupée' } });
    expect(ligne.erreur.pile).toContain('journal.test.ts');
  });

  it('ajoute la requête en cours, même après une attente', async () => {
    const { lignes, journal } = journalTest();
    await Promise.all(
      ['aaa', 'bbb'].map((id) =>
        requeteEnCours.run(id, async () => {
          await new Promise((r) => setTimeout(r, 1));
          journal.info(`événement ${id}`);
        }),
      ),
    );
    expect(lignes[0]).toMatch(/événement aaa requete=aaa$/);
    expect(lignes[1]).toMatch(/événement bbb requete=bbb$/);
  });
});
