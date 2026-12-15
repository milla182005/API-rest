import { beforeEach, describe, expect, it } from 'vitest';
import { Reservation } from '../domain/reservation';
import { CatalogueEnMemoire } from '../infrastructure/memoire/catalogue-en-memoire';
import { DepotReservationsEnMemoire } from '../infrastructure/memoire/depot-reservations-en-memoire';
import { TransactionEnMemoire } from '../infrastructure/memoire/transaction-en-memoire';
import { AnnulerReservation, ChangerRetrait } from './gerer-reservation';
import { ReserverDocument } from './reserver-document';

const INCONNUE = { ok: false, raison: 'reservation-inconnue' };

let deLea: Reservation[];
let deSam: Reservation;
let depot: DepotReservationsEnMemoire;
const catalogue = new CatalogueEnMemoire();

beforeEach(() => {
  deLea = ['l1', 'l2', 'l3', 'l4', 'l5'].map((livre) => new Reservation('lea', livre, 'tilleuls'));
  deSam = new Reservation('sam', 'l6', 'gare');
  depot = new DepotReservationsEnMemoire([...deLea, deSam]);
});

describe('AnnulerReservation', () => {
  it('libère une place, que Léa peut reprendre avec le même livre', async () => {
    const annuler = new AnnulerReservation(depot, new TransactionEnMemoire());
    expect(await annuler.executer({ usagerId: 'lea', reservationId: deLea[0].id })).toEqual({ ok: true });
    expect(await depot.compterActives('lea')).toBe(4);

    const reserver = new ReserverDocument(depot, catalogue, new TransactionEnMemoire());
    const nouvelle = await reserver.executer({ usagerId: 'lea', documentId: 'l1', retraitId: 'tilleuls', quantite: 1 });
    expect(nouvelle.accepte).toBe(true);
    expect(await depot.compterActives('lea')).toBe(5);
  });

  it("refuse la réservation de quelqu'un d'autre ou déjà annulée", async () => {
    const annuler = new AnnulerReservation(depot, new TransactionEnMemoire());
    expect(await annuler.executer({ usagerId: 'lea', reservationId: deSam.id })).toEqual(INCONNUE);
    expect(deSam.active).toBe(true);

    await annuler.executer({ usagerId: 'lea', reservationId: deLea[0].id });
    expect(await annuler.executer({ usagerId: 'lea', reservationId: deLea[0].id })).toEqual(INCONNUE);
  });
});

describe('ChangerRetrait', () => {
  it('change le lieu sans toucher au nombre de réservations', async () => {
    const changer = new ChangerRetrait(depot, catalogue, new TransactionEnMemoire());
    expect(await changer.executer({ usagerId: 'lea', reservationId: deLea[0].id, retraitId: 'lac' })).toEqual({ ok: true });
    expect((await depot.listerActives('lea'))[0].retraitId).toBe('lac');
    expect(await depot.compterActives('lea')).toBe(5);
  });

  it("refuse une médiathèque absente du réseau ou la réservation de quelqu'un d'autre", async () => {
    const changer = new ChangerRetrait(depot, catalogue, new TransactionEnMemoire());
    expect(await changer.executer({ usagerId: 'lea', reservationId: deLea[0].id, retraitId: 'absente' })).toEqual({
      ok: false,
      raison: 'mediatheque-inconnue',
    });
    expect(deLea[0].retraitId).toBe('tilleuls');
    expect(await changer.executer({ usagerId: 'lea', reservationId: deSam.id, retraitId: 'lac' })).toEqual(INCONNUE);
  });
});
