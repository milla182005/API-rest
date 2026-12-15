import { Hono } from 'hono';
import { lireCorps, type Dependances } from './contexte';

/** Texte reçu, raccourci et sans les codes de retrait qu'une adresse peut contenir. */
const nettoyer = (valeur: unknown, longueur: number) =>
  typeof valeur === 'string' ? valeur.replace(/\/(guichet|retraits)\/[^\s/?#:"')]+/g, '/$1/…').slice(0, longueur) : undefined;

/** Le site signale ici ses plantages : sans ça, ils restent dans le navigateur de l'usager. */
export function routesErreursSite({ journal }: Pick<Dependances, 'journal'>) {
  const routes = new Hono();

  routes.post('/erreurs-site', async (c) => {
    const corps = await lireCorps(c);
    const message = nettoyer(corps?.message, 300);
    if (!message) return c.json({ error: 'Il faut un message.' }, 400);
    journal.error('plantage du site', { message, page: nettoyer(corps.page, 100), pile: nettoyer(corps.pile, 2000) });
    return c.json({ ok: true });
  });

  return routes;
}
