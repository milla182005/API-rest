import { serve } from '@hono/node-server';
import { AnnulerReservation, ChangerRetrait } from './application/gerer-reservation';
import { RechercherLivres } from './application/rechercher-livres';
import { ReserverDocument } from './application/reserver-document';
import { RetirerReservation } from './application/retirer-reservation';
import { CatalogueEnMemoire } from './infrastructure/catalogue-en-memoire';
import { DepotReservationsEnMemoire } from './infrastructure/depot-reservations-en-memoire';
import { reservationsInitiales } from './infrastructure/donnees';
import { creerApp } from './infrastructure/routes';

// Le seul endroit qui choisit les adapters. Passer à PostgreSQL = changer ces lignes.
const catalogue = new CatalogueEnMemoire();
const depot = new DepotReservationsEnMemoire(reservationsInitiales());
const app = creerApp({
  catalogue,
  depot,
  rechercher: new RechercherLivres(catalogue, depot),
  reserver: new ReserverDocument(depot, catalogue),
  retirer: new RetirerReservation(depot),
  annuler: new AnnulerReservation(depot),
  changerRetrait: new ChangerRetrait(depot, catalogue),
});

serve({ fetch: app.fetch, port: 3001 }, ({ port }) =>
  console.log(`API prête sur http://localhost:${port}/api`),
);
