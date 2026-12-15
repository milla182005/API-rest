import { beforeEach, describe, expect, it } from 'vitest';
import type { Reservation } from '../domain/reservation';
import { CatalogueEnMemoire } from '../infrastructure/memoire/catalogue-en-memoire';
import { DepotReservationsEnMemoire } from '../infrastructure/memoire/depot-reservations-en-memoire';
import { TransactionEnMemoire } from '../infrastructure/memoire/transaction-en-memoire';
import { reservationExemple } from '../infrastructure/memoire/reservation-exemple';
import { ChangerRetrait } from './changer-retrait';

const INCONNUE = { ok: false, raison: 'reservation-inconnue' };

let deLea: Reservation[];
let deSam: Reservation;
let depot: DepotReservationsEnMemoire;
const catalogue = new CatalogueEnMemoire();

beforeEach(() => {
  deLea = ['l1', 'l2', 'l3', 'l4', 'l5'].map((livre) => reservationExemple('lea', livre, 'tilleuls'));
  deSam = reservationExemple('sam', 'l6', 'gare');
  depot = new DepotReservationsEnMemoire([...deLea, deSam]);
});

describe('ChangerRetrait', () => {
  it('change le lieu sans toucher au nombre de réservations', async () => {
    const changer = new ChangerRetrait(catalogue, new TransactionEnMemoire(depot));
    expect(await changer.executer({ usagerId: 'lea', reservationId: deLea[0].id, retraitId: 'lac' })).toEqual({ ok: true });
    expect((await depot.listerActives('lea'))[0].retraitId).toBe('lac');
    expect(await depot.compterActives('lea')).toBe(5);
  });

  it("refuse une médiathèque absente du réseau ou la réservation de quelqu'un d'autre", async () => {
    const changer = new ChangerRetrait(catalogue, new TransactionEnMemoire(depot));
    expect(await changer.executer({ usagerId: 'lea', reservationId: deLea[0].id, retraitId: 'absente' })).toEqual({
      ok: false,
      raison: 'mediatheque-inconnue',
    });
    expect((await depot.listerActives('lea'))[0].retraitId).toBe('tilleuls');
    expect(await changer.executer({ usagerId: 'lea', reservationId: deSam.id, retraitId: 'lac' })).toEqual(INCONNUE);
  });
});
