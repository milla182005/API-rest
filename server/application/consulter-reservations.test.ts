import { expect, it } from 'vitest';
import { CatalogueEnMemoire } from '../infrastructure/memoire/catalogue-en-memoire';
import { DepotReservationsEnMemoire } from '../infrastructure/memoire/depot-reservations-en-memoire';
import { reservationExemple } from '../infrastructure/memoire/reservation-exemple';
import { ConsulterReservations } from './consulter-reservations';

const catalogue = new CatalogueEnMemoire();

it('donne à chacun ses réservations actives, avec le livre et le lieu', async () => {
  const depot = new DepotReservationsEnMemoire([
    reservationExemple('lea', 'l6', 'gare', 2),
    reservationExemple('lea', 'l7', 'gare', 1, 'annulee'),
    reservationExemple('sam', 'l8', 'gare'),
  ]);
  const miennes = await new ConsulterReservations(depot, catalogue).executer('lea');
  expect(miennes).toHaveLength(1);
  expect(miennes[0]).toMatchObject({ reservation: { quantite: 2 }, livre: { id: 'l6' }, retrait: { nom: 'Quartier Gare' } });
});

it('signale clairement une réservation dont le livre a été effacé', async () => {
  const depot = new DepotReservationsEnMemoire([reservationExemple('lea', 'efface', 'gare')]);
  await expect(new ConsulterReservations(depot, catalogue).executer('lea')).rejects.toThrow("n'existe plus");
});
