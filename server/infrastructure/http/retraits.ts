import { Hono, type Context } from 'hono';
import type { Retrait } from '../../../shared/types';
import type { Dependances } from './contexte';

const CODE_INCONNU = 'Aucune réservation ne correspond à ce code.';

/** Guichet. À protéger par une connexion du personnel quand il y en aura une. */
export function routesRetraits({ consulterRetrait, retirer }: Dependances) {
  const routes = new Hono();

  async function repondreFiche(c: Context, code: string) {
    const resultat = await consulterRetrait.executer(code);
    if (!resultat.ok) return c.json({ error: CODE_INCONNU }, 404);
    const { reservation, livre, retrait } = resultat;
    const fiche: Retrait = { livre, retrait, quantite: reservation.quantite, statut: reservation.statut };
    return c.json(fiche);
  }

  routes.get('/retraits/:code', (c) => repondreFiche(c, c.req.param('code')));

  routes.post('/retraits/:code', async (c) => {
    const code = c.req.param('code');
    const resultat = await retirer.executer(code);
    if (resultat.ok) return repondreFiche(c, code);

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
