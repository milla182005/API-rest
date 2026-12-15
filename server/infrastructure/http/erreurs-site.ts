import { Hono } from 'hono';
import { lireCorps, type Dependances } from './contexte';

const couper = (valeur: unknown, longueur: number) => (typeof valeur === 'string' ? valeur.slice(0, longueur) : undefined);

/** Le site signale ici ses plantages : sans ça, ils restent dans le navigateur de l'usager. */
export function routesErreursSite({ journal }: Pick<Dependances, 'journal'>) {
  const routes = new Hono();

  routes.post('/erreurs-site', async (c) => {
    const corps = await lireCorps(c);
    const message = couper(corps?.message, 300);
    if (!message) return c.json({ error: 'Il faut un message.' }, 400);
    journal.error('plantage du site', { message, page: couper(corps.page, 100), pile: couper(corps.pile, 2000) });
    return c.json({ ok: true });
  });

  return routes;
}
