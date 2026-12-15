import { AnnulerReservation } from './application/annuler-reservation';
import { ChangerRetrait } from './application/changer-retrait';
import { ConsulterReservations } from './application/consulter-reservations';
import { ConsulterRetrait } from './application/consulter-retrait';
import { ListerMediatheques } from './application/lister-mediatheques';
import { NoterLivre } from './application/noter-livre';
import type { Journal } from './application/ports';
import { RechercherLivres } from './application/rechercher-livres';
import { ReserverDocument } from './application/reserver-document';
import { RetirerReservation } from './application/retirer-reservation';
import { creerApp } from './infrastructure/http/app';
import { tracer } from './infrastructure/journal/tracer';
import { CatalogueEnMemoire } from './infrastructure/memoire/catalogue-en-memoire';
import { DepotNotesEnMemoire } from './infrastructure/memoire/depot-notes-en-memoire';
import { DepotReservationsEnMemoire } from './infrastructure/memoire/depot-reservations-en-memoire';
import { lea, notesInitiales, reservationsInitiales } from './infrastructure/memoire/donnees';
import { TransactionEnMemoire } from './infrastructure/memoire/transaction-en-memoire';

/** Le seul endroit qui choisit les adapters. Passer à PostgreSQL = changer les quatre premières lignes, avec des adapters qui respectent `contrats`. */
export function composer(journal: Journal) {
  const catalogue = new CatalogueEnMemoire();
  const depot = new DepotReservationsEnMemoire(reservationsInitiales());
  const notes = new DepotNotesEnMemoire(notesInitiales());
  const transaction = new TransactionEnMemoire(depot);

  return creerApp({
    journal,
    usager: lea,
    mediatheques: new ListerMediatheques(catalogue),
    rechercher: new RechercherLivres(catalogue, depot, notes),
    noter: tracer(journal, 'note', new NoterLivre(notes, catalogue), (demande) => demande),
    mesReservations: new ConsulterReservations(depot, catalogue),
    reserver: tracer(journal, 'réservation', new ReserverDocument(catalogue, transaction), (demande, r) => ({
      ...demande,
      reservationId: r.accepte ? r.numero : undefined,
    })),
    consulterRetrait: new ConsulterRetrait(depot, catalogue),
    retirer: tracer(journal, 'retrait au guichet', new RetirerReservation(transaction), (_code, r) =>
      r.ok ? { reservationId: r.reservation.id, usagerId: r.reservation.usagerId } : {},
    ),
    annuler: tracer(journal, 'annulation', new AnnulerReservation(transaction), (demande) => demande),
    changerRetrait: tracer(journal, 'changement de lieu', new ChangerRetrait(catalogue, transaction), (demande) => demande),
  });
}
