import { beforeEach, expect, it } from 'vitest';
import type { Reservation } from '../domain/reservation';
import { DepotReservationsEnMemoire } from '../infrastructure/memoire/depot-reservations-en-memoire';
import { TransactionEnMemoire } from '../infrastructure/memoire/transaction-en-memoire';
import { reservationExemple } from '../infrastructure/memoire/reservation-exemple';
import { RetirerReservation } from './retirer-reservation';

let reservation: Reservation;
let depot: DepotReservationsEnMemoire;
let retirer: RetirerReservation;

beforeEach(() => {
  reservation = reservationExemple('lea', 'l5', 'tilleuls', 2);
  depot = new DepotReservationsEnMemoire([reservation, reservationExemple('lea', 'l6', 'tilleuls')]);
  retirer = new RetirerReservation(new TransactionEnMemoire(depot));
});

it('libère la place de Léa mais garde les exemplaires hors du stock', async () => {
  expect((await retirer.executer(reservation.codeRetrait)).ok).toBe(true);
  expect(await depot.compterActives('lea')).toBe(1);
  expect((await depot.compterExemplairesSortis(['l5'])).get('l5')).toBe(2);
});

it('refuse un code déjà utilisé, annulé ou inconnu', async () => {
  await retirer.executer(reservation.codeRetrait);
  expect(await retirer.executer(reservation.codeRetrait)).toEqual({ ok: false, raison: 'deja-retiree' });

  const annulee = reservationExemple('lea', 'l7', 'tilleuls', 1, 'annulee');
  await depot.enregistrer(annulee);
  expect(await retirer.executer(annulee.codeRetrait)).toEqual({ ok: false, raison: 'annulee' });
  expect((await depot.compterExemplairesSortis(['l7'])).get('l7')).toBe(0);

  expect(await retirer.executer('ABCDEFGH')).toEqual({ ok: false, raison: 'code-inconnu' });
});
