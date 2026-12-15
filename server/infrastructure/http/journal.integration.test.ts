import { expect, it } from 'vitest';
import type { MonCompte } from '../../../shared/types';
import { composer } from '../../composition';
import { creerJournal, type Niveau } from '../journal/journal';
import { creerApp } from './app';
import type { Dependances } from './contexte';

type Ligne = { niveau: string; evenement: string; requete: string } & Record<string, unknown>;
function journalLu(niveau: Niveau = 'info') {
  const lignes: Ligne[] = [];
  return { lignes, journal: creerJournal({ niveau, format: 'json', ecrire: (l) => lignes.push(JSON.parse(l)) }) };
}
const json = (method: string, corps: unknown) => ({ method, body: JSON.stringify(corps) });

it('relie la décision et la requête par la même référence, donnée aussi dans la réponse', async () => {
  const { lignes, journal } = journalLu();
  const res = await composer(journal).request('/api/reservations', json('POST', { livreId: 'l6', retraitId: 'gare', quantite: 99 }));

  expect(lignes).toMatchObject([
    { niveau: 'info', evenement: 'réservation : refus', raison: 'stock-insuffisant', usagerId: 'lea', documentId: 'l6' },
    { niveau: 'info', evenement: 'POST /api/reservations', statut: 409 },
  ]);
  expect(lignes.map((l) => l.requete)).toEqual(Array(2).fill(res.headers.get('X-Request-Id')));
});

it("n'écrit jamais un code de retrait, même en détail maximal", async () => {
  const { lignes, journal } = journalLu('debug');
  const app = composer(journal);
  const moi = (await (await app.request('/api/moi')).json()) as MonCompte;
  const { id, codeRetrait } = moi.reservations[0];
  await app.request(`/api/retraits/${codeRetrait}`);
  await app.request(`/api/retraits/${codeRetrait}`, { method: 'POST' });
  await app.request(`/api/retraits/${codeRetrait}`, { method: 'POST' });

  expect(lignes.map((l) => l.evenement)).toEqual([
    'GET /api/moi',
    'GET /api/retraits/:code',
    'retrait au guichet : ok',
    'POST /api/retraits/:code',
    'retrait au guichet : refus',
    'POST /api/retraits/:code',
  ]);
  expect(lignes[2]).toMatchObject({ reservationId: id, usagerId: 'lea' });
  expect(JSON.stringify(lignes)).not.toContain(codeRetrait);
});

it('laisse les simples lectures de côté au niveau normal', async () => {
  const { lignes, journal } = journalLu();
  await composer(journal).request('/api/livres');
  expect(lignes).toEqual([]);
});

it("sur une panne, garde la pile dans le journal et ne donne qu'une référence à l'usager", async () => {
  const { lignes, journal } = journalLu();
  const mediatheques = { executer: () => Promise.reject(new Error('base coupée')) };
  const app = creerApp({ journal, usager: { id: 'lea' }, mediatheques } as unknown as Dependances);

  const res = await app.request('/api/mediatheques');
  expect(res.status).toBe(500);
  expect(await res.json()).toEqual({ error: `Erreur interne, référence ${lignes[0].requete}.` });
  expect(lignes).toMatchObject([{ niveau: 'error', evenement: 'GET /api/mediatheques', statut: 500, erreur: { message: 'base coupée' } }]);
});

it('note un plantage du site, borné, et refuse un signalement vide ou énorme', async () => {
  const { lignes, journal } = journalLu();
  const app = composer(journal);
  const signaler = async (corps: unknown) => (await app.request('/api/erreurs-site', json('POST', corps))).status;

  expect(await signaler({ message: 'x'.repeat(1000), page: '/compte' })).toBe(200);
  expect(lignes[0]).toMatchObject({ niveau: 'error', evenement: 'plantage du site', page: '/compte', message: 'x'.repeat(300) });
  await signaler({ message: 'échec sur /guichet/ABCDEFGH', page: '/guichet/ABCDEFGH', pile: 'at http://localhost/api/retraits/ABCDEFGH:1:2' });
  expect(JSON.stringify(lignes)).not.toContain('ABCDEFGH');
  expect(await signaler({})).toBe(400);
  expect(await signaler({ message: 'x'.repeat(20_000) })).toBe(413);
});
