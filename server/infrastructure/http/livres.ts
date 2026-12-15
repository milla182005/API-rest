import { Hono } from 'hono';
import { LIVRE_INCONNU, lireCorps, type Dependances } from './contexte';

/** Catalogue, notes et liste des médiathèques. */
export function routesLivres({ usager, catalogue, rechercher, noter }: Dependances) {
  const routes = new Hono();

  routes.get('/livres', async (c) =>
    c.json(
      await rechercher.executer(
        {
          texte: c.req.query('q'),
          categorie: c.req.query('categorie'),
          mediathequeId: c.req.query('mediatheque'),
        },
        usager.id,
      ),
    ),
  );

  routes.put('/livres/:id/note', async (c) => {
    const corps = await lireCorps(c);
    const resultat = await noter.executer({ usagerId: usager.id, documentId: c.req.param('id'), etoiles: corps?.etoiles });
    if (resultat.ok) return c.json({ ok: true });
    return resultat.raison === 'note-invalide'
      ? c.json({ error: 'La note va de 1 à 5 étoiles.' }, 400)
      : c.json({ error: LIVRE_INCONNU }, 404);
  });

  routes.get('/mediatheques', async (c) => c.json(await catalogue.listerMediatheques()));

  return routes;
}
