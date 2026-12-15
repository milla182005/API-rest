import { expect, it } from 'vitest';
import { CatalogueEnMemoire } from '../infrastructure/memoire/catalogue-en-memoire';
import { DepotNotesEnMemoire } from '../infrastructure/memoire/depot-notes-en-memoire';
import { DepotReservationsEnMemoire } from '../infrastructure/memoire/depot-reservations-en-memoire';
import { reservationExemple } from '../infrastructure/memoire/reservation-exemple';
import { RechercherLivres } from './rechercher-livres';

it('joint à chaque livre son stock restant et ses avis', async () => {
  const reservations = new DepotReservationsEnMemoire([
    reservationExemple('sam', 'l6', 'gare', 3), // 4 exemplaires
    reservationExemple('lea', 'l6', 'gare', 1, 'annulee'),
  ]);
  const notes = new DepotNotesEnMemoire([{ usagerId: 'sam', documentId: 'l6', etoiles: 4 }]);
  const rechercher = new RechercherLivres(new CatalogueEnMemoire(), reservations, notes);

  const [monteCristo] = await rechercher.executer({ texte: 'monte-cristo' }, 'lea');
  expect(monteCristo).toMatchObject({ id: 'l6', disponibles: 1, avis: { moyenne: 4, nombre: 1, maNote: null } });

  const [jamaisNote] = await rechercher.executer({ texte: 'ravage' }, 'lea');
  expect(jamaisNote).toMatchObject({ disponibles: jamaisNote.exemplaires, avis: { moyenne: 0, nombre: 0, maNote: null } });
});
