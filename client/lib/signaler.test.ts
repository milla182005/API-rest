import { afterEach, expect, it, vi } from 'vitest';
import { signaler } from './signaler';

afterEach(() => vi.unstubAllGlobals());

function envoye(erreur: unknown, adresse = '/compte') {
  const fetch = vi.fn((_chemin: string, _options: RequestInit) => Promise.resolve());
  vi.stubGlobal('fetch', fetch);
  vi.stubGlobal('window', { location: { pathname: adresse } });
  signaler(erreur);
  return JSON.parse(fetch.mock.calls[0][1].body as string);
}

it('garde la pile d’une erreur sans message, que le serveur refuserait sinon', () => {
  expect(envoye(new Error())).toMatchObject({ message: 'Erreur sans message', pile: expect.stringContaining('signaler.test.ts') });
});

it('n’envoie pas le code de retrait contenu dans l’adresse', () => {
  expect(envoye('panne', '/guichet/ABCDEFGH')).toEqual({ message: 'panne', page: '/guichet' });
});
