import { expect, it } from 'vitest';
import { CatalogueEnMemoire } from '../infrastructure/memoire/catalogue-en-memoire';
import { DepotReservationsEnMemoire } from '../infrastructure/memoire/depot-reservations-en-memoire';
import { reservationExemple } from '../infrastructure/memoire/reservation-exemple';
import { ConsulterRetrait } from './consulter-retrait';

const catalogue = new CatalogueEnMemoire();

it('retrouve une réservation par son code, même annulée, et refuse un code inconnu', async () => {
  const annulee = reservationExemple('lea', 'l6', 'gare', 1, 'annulee');
  const consulter = new ConsulterRetrait(new DepotReservationsEnMemoire([annulee]), catalogue);
  expect(await consulter.executer(annulee.codeRetrait)).toMatchObject({ ok: true, reservation: { statut: 'annulee' }, livre: { id: 'l6' } });
  expect(await consulter.executer('ABCDEFGH')).toEqual({ ok: false, raison: 'code-inconnu' });
});
