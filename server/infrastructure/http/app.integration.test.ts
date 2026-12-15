import { expect, it } from 'vitest';
import type { LivreDisponible, MonCompte, Retrait } from '../../../shared/types';
import { composer } from '../../composition';
import { creerJournal } from '../journal/journal';

// Le parcours complet, de la requête HTTP jusqu'au dépôt, avec les données de démonstration.
function client() {
  const app = composer(creerJournal({ niveau: 'silent' }));
  return async <T = { error: string }>(method: string, chemin: string, corps?: unknown) => {
    const res = await app.request(`/api${chemin}`, { method, body: corps === undefined ? undefined : JSON.stringify(corps) });
    return { statut: res.status, corps: (await res.json()) as T };
  };
}

it('réserve, refuse la sixième, retire au guichet, puis libère une place', async () => {
  const appeler = client();
  const moi = async () => (await appeler<MonCompte>('GET', '/moi')).corps;
  const avant = (await moi()).reservations.length;
  expect(avant).toBe(4);

  const livres = (await appeler<LivreDisponible[]>('GET', '/livres')).corps.filter((l) => l.disponibles > 0);
  const reserver = (livreId: string) => appeler('POST', '/reservations', { livreId, retraitId: 'tilleuls' });
  expect((await reserver(livres[0].id)).statut).toBe(201);
  expect((await reserver(livres[1].id)).statut).toBe(409);

  const { codeRetrait } = (await moi()).reservations[0];
  expect((await appeler<Retrait>('POST', `/retraits/${codeRetrait}`)).corps.statut).toBe('retiree');
  expect((await appeler('POST', `/retraits/${codeRetrait}`)).statut).toBe(409);
  expect((await reserver(livres[1].id)).statut).toBe(201);
});

it('note un livre et retrouve sa note dans le catalogue', async () => {
  const appeler = client();
  const avis = async () => (await appeler<LivreDisponible[]>('GET', '/livres?q=monte-cristo')).corps[0].avis;
  const avant = await avis();
  expect(avant.maNote).toBeNull();
  expect((await appeler('PUT', '/livres/l6/note', { etoiles: 4 })).statut).toBe(200);
  expect(await avis()).toMatchObject({ nombre: avant.nombre + 1, maNote: 4 });
});

it('répond proprement aux demandes invalides', async () => {
  const appeler = client();
  expect((await appeler('PUT', '/livres/l6/note', { etoiles: 6 })).statut).toBe(400);
  expect((await appeler('PUT', '/livres/l6/note')).statut).toBe(400);
  expect((await appeler('PUT', '/livres/absent/note', { etoiles: 3 })).statut).toBe(404);
  expect((await appeler('POST', '/reservations', {})).statut).toBe(400);
  expect((await appeler('POST', '/reservations', { livreId: 'l6', retraitId: 'tilleuls', quantite: 1.5 })).statut).toBe(400);
  expect((await appeler('POST', '/reservations', { livreId: 'absent', retraitId: 'tilleuls' })).statut).toBe(404);
  expect((await appeler('PATCH', '/reservations/absente', { retraitId: 'gare' })).statut).toBe(404);
  expect((await appeler('DELETE', '/reservations/absente')).statut).toBe(404);
  expect((await appeler('GET', '/retraits/ABCDEFGH')).statut).toBe(404);
  expect((await appeler('GET', '/inconnu')).statut).toBe(404);
});
