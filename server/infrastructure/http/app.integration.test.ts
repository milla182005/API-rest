import { expect, it } from 'vitest';
import { NOTE_MAX, type LivreDisponible, type MonCompte, type Retrait } from '../../../shared/types';
import { composer } from '../../composition';
import * as note from '../../domain/note';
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

  const [{ codeRetrait }, aAnnuler] = (await moi()).reservations;
  expect((await appeler<Retrait>('POST', `/retraits/${codeRetrait}`)).corps.statut).toBe('retiree');
  expect((await appeler('POST', `/retraits/${codeRetrait}`)).statut).toBe(409);
  expect((await reserver(livres[1].id)).statut).toBe(201);

  expect((await appeler('DELETE', `/reservations/${aAnnuler.id}`)).statut).toBe(200);
  expect(await appeler('POST', `/retraits/${aAnnuler.codeRetrait}`)).toEqual({ statut: 409, corps: { error: 'Cette réservation a été annulée.' } });
  expect((await appeler<Retrait>('GET', `/retraits/${aAnnuler.codeRetrait}`)).corps.statut).toBe('annulee');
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

it('annonce au site la même note maximale que la règle', () => expect(NOTE_MAX).toBe(note.NOTE_MAX));

it('refuse une demande venue d’un autre site, accepte celle du site', async () => {
  const app = composer(creerJournal({ niveau: 'silent' }));
  const reserver = (entetes: Record<string, string>, hote = 'localhost:5173') =>
    app.request(`http://${hote}/api/reservations`, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain', ...entetes },
      body: JSON.stringify({ livreId: 'l6', retraitId: 'gare' }),
    });
  expect((await reserver({ Origin: 'https://mechant.example' })).status).toBe(403);
  expect((await reserver({ Origin: 'null' })).status).toBe(403);
  expect((await reserver({ Origin: 'http://mechant.example' }, 'mechant.example')).status).toBe(403);
  expect((await app.request('http://mechant.example/api/moi')).status).toBe(403);
  expect((await reserver({ Origin: 'http://localhost:5173' })).status).toBe(201);
});
