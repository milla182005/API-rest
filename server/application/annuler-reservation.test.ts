import { beforeEach, describe, expect, it } from 'vitest';
import type { Reservation } from '../domain/reservation';
import { CatalogueEnMemoire } from '../infrastructure/memoire/catalogue-en-memoire';
import { DepotReservationsEnMemoire } from '../infrastructure/memoire/depot-reservations-en-memoire';
import { TransactionEnMemoire } from '../infrastructure/memoire/transaction-en-memoire';
import { reservationExemple } from '../infrastructure/memoire/reservation-exemple';
import { AnnulerReservation } from './annuler-reservation';
import { ReserverDocument } from './reserver-document';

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

describe('AnnulerReservation', () => {
  it('libère une place, que Léa peut reprendre avec le même livre', async () => {
    const annuler = new AnnulerReservation(new TransactionEnMemoire(depot));
    expect(await annuler.executer({ usagerId: 'lea', reservationId: deLea[0].id })).toEqual({ ok: true });
    expect(await depot.compterActives('lea')).toBe(4);

    const reserver = new ReserverDocument(catalogue, new TransactionEnMemoire(depot));
    const nouvelle = await reserver.executer({ usagerId: 'lea', documentId: 'l1', retraitId: 'tilleuls', quantite: 1 });
    expect(nouvelle.accepte).toBe(true);
    expect(await depot.compterActives('lea')).toBe(5);
  });

  it("refuse la réservation de quelqu'un d'autre ou déjà annulée", async () => {
    const annuler = new AnnulerReservation(new TransactionEnMemoire(depot));
    expect(await annuler.executer({ usagerId: 'lea', reservationId: deSam.id })).toEqual(INCONNUE);
    expect(await depot.compterActives('sam')).toBe(1);

    await annuler.executer({ usagerId: 'lea', reservationId: deLea[0].id });
    expect(await annuler.executer({ usagerId: 'lea', reservationId: deLea[0].id })).toEqual(INCONNUE);
  });
});
