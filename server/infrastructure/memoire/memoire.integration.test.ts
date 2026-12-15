import { contratCatalogue } from '../contrats/catalogue';
import { contratDepotNotes } from '../contrats/depot-notes';
import { contratDepotReservations } from '../contrats/depot-reservations';
import { contratTransaction } from '../contrats/transaction';
import { CatalogueEnMemoire } from './catalogue-en-memoire';
import { DepotNotesEnMemoire } from './depot-notes-en-memoire';
import { DepotReservationsEnMemoire } from './depot-reservations-en-memoire';
import { TransactionEnMemoire } from './transaction-en-memoire';

contratCatalogue('CatalogueEnMemoire', async () => new CatalogueEnMemoire());
contratDepotNotes('DepotNotesEnMemoire', async (initiales) => new DepotNotesEnMemoire(initiales));
contratDepotReservations('DepotReservationsEnMemoire', async (initiales) => new DepotReservationsEnMemoire(initiales));
contratTransaction('TransactionEnMemoire', async () => {
  const depot = new DepotReservationsEnMemoire();
  return { transaction: new TransactionEnMemoire(depot), depot };
});
