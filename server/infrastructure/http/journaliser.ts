import { randomUUID } from 'node:crypto';
import type { MiddlewareHandler } from 'hono';
import { routePath } from 'hono/route';
import type { Journal } from '../../application/ports';
import { requeteEnCours } from '../journal/journal';

const LENTE = 500; // ms

/**
 * Une ligne par requête, quand elle est terminée :
 * erreur pour une panne, avertissement si elle est lente, info si elle écrit ou est refusée, debug pour une simple lecture.
 * On note le modèle de la route (/retraits/:code) et pas l'adresse, qui contient parfois un code de retrait.
 */
export const journaliser =
  (journal: Journal): MiddlewareHandler =>
  (c, next) => {
    const id = randomUUID().slice(0, 8);
    c.header('X-Request-Id', id);
    return requeteEnCours.run(id, async () => {
      const debut = performance.now();
      await next();

      const duree = Math.round(performance.now() - debut);
      const { method } = c.req;
      const statut = c.res.status;
      const details = { statut, duree: `${duree}ms` };
      const requete = `${method} ${routePath(c, -1)}`;

      if (c.error || statut >= 500) journal.error(requete, { ...details, erreur: c.error });
      else if (duree >= LENTE) journal.warn(`${requete} lente`, details);
      else if (method !== 'GET' || statut >= 400) journal.info(requete, details);
      else journal.debug(requete, details);
    });
  };
