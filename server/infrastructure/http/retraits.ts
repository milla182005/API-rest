import { Hono } from 'hono';
import type { Retrait } from '../../../shared/types';
import type { Reservation } from '../../domain/reservation';
import { completer, type Dependances } from './contexte';

const CODE_INCONNU = 'Aucune réservation ne correspond à ce code.';

/** Guichet. À protéger par une connexion du personnel quand il y en aura une. */
export function routesRetraits({ catalogue, depot, retirer }: Dependances) {
  const routes = new Hono();
  const decrireRetrait = async (r: Reservation): Promise<Retrait> => ({ ...(await completer(catalogue, r)), statut: r.statut });

  routes.get('/retraits/:code', async (c) => {
    const reservation = await depot.trouverParCode(c.req.param('code'));
    return reservation ? c.json(await decrireRetrait(reservation)) : c.json({ error: CODE_INCONNU }, 404);
  });

  routes.post('/retraits/:code', async (c) => {
    const resultat = await retirer.executer(c.req.param('code'));
    if (resultat.ok) return c.json(await decrireRetrait(resultat.reservation));

    switch (resultat.raison) {
      case 'code-inconnu':
        return c.json({ error: CODE_INCONNU }, 404);
      case 'deja-retiree':
        return c.json({ error: 'Cette réservation a déjà été retirée.' }, 409);
      case 'annulee':
        return c.json({ error: 'Cette réservation a été annulée.' }, 409);
    }
  });

  return routes;
}
