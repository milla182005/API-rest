import { beforeEach, describe, expect, it } from 'vitest';
import { Reservation } from '../domain/reservation';
import { CatalogueEnMemoire } from '../infrastructure/catalogue-en-memoire';
import { DepotReservationsEnMemoire } from '../infrastructure/depot-reservations-en-memoire';
import { ReserverDocument } from './reserver-document';

describe('ReserverDocument', () => {
  let depot: DepotReservationsEnMemoire;
  let reserver: ReserverDocument;

  beforeEach(() => {
    // Léa : quatre réservations actives et une annulée
    depot = new DepotReservationsEnMemoire([
      ...['l1', 'l2', 'l3', 'l4'].map((livre) => new Reservation('lea', livre, 'tilleuls')),
      new Reservation('lea', 'l5', 'tilleuls', false),
    ]);
    reserver = new ReserverDocument(depot, new CatalogueEnMemoire());
  });

  it('accepte le premier livre de Léa, puis refuse le second', async () => {
    const premier = await reserver.executer({ usagerId: 'lea', documentId: 'l6', retraitId: 'tilleuls' });
    expect(premier.accepte).toBe(true);
    expect(await depot.compterActives('lea')).toBe(5);

    const second = await reserver.executer({ usagerId: 'lea', documentId: 'l7', retraitId: 'tilleuls' });
    expect(second).toEqual({ accepte: false, raison: 'limite-atteinte' });
    expect(await depot.compterActives('lea')).toBe(5);
  });

  it("n'enregistre rien si le livre ou la médiathèque n'existe pas", async () => {
    expect(await reserver.executer({ usagerId: 'lea', documentId: 'absent', retraitId: 'tilleuls' })).toEqual({
      accepte: false,
      raison: 'livre-inconnu',
    });
    expect(await reserver.executer({ usagerId: 'lea', documentId: 'l6', retraitId: 'absente' })).toEqual({
      accepte: false,
      raison: 'mediatheque-inconnue',
    });
    expect(await depot.compterActives('lea')).toBe(4);
  });
});
