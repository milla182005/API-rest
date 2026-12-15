import { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { requeteEnCours } from '../journal/journal';
import type { Dependances } from './contexte';
import { routesErreursSite } from './erreurs-site';
import { journaliser } from './journaliser';
import { proteger } from './proteger';
import { routesLivres } from './livres';
import { routesReservations } from './reservations';
import { routesRetraits } from './retraits';

// Traduction entre HTTP et l'application : aucune règle métier dans ce dossier.
export function creerApp(dependances: Dependances) {
  const app = new Hono().basePath('/api');
  app.use(journaliser(dependances.journal));
  app.use(proteger);
  app.use(bodyLimit({ maxSize: 10_000, onError: (c) => c.json({ error: 'Demande trop volumineuse.' }, 413) }));

  app.route('/', routesLivres(dependances));
  app.route('/', routesReservations(dependances));
  app.route('/', routesRetraits(dependances));
  app.route('/', routesErreursSite(dependances));

  app.notFound((c) => c.json({ error: 'Introuvable' }, 404));
  // L'erreur est notée par journaliser(), avec la même référence que celle donnée à l'usager
  app.onError((_, c) => c.json({ error: `Erreur interne, référence ${requeteEnCours.getStore()}.` }, 500));

  return app;
}
