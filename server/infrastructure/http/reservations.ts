import { Hono, type Context } from 'hono';
import type { MaReservation, MonCompte } from '../../../shared/types';
import type { ResultatGestion } from '../../application/gerer-reservation';
import { PLAFOND_RESERVATIONS } from '../../domain/limite-reservations';
import { LIVRE_INCONNU, MEDIATHEQUE_INCONNUE, completer, lireCorps, type Dependances } from './contexte';

function repondreGestion(c: Context, resultat: ResultatGestion) {
  if (resultat.ok) return c.json({ ok: true });
  const error =
    resultat.raison === 'reservation-inconnue' ? "Cette réservation n'est plus active." : MEDIATHEQUE_INCONNUE;
  return c.json({ error }, 404);
}

/** Le compte de l'usager connecté et ses réservations. */
export function routesReservations({ usager, catalogue, depot, reserver, annuler, changerRetrait }: Dependances) {
  const routes = new Hono();

  routes.get('/moi', async (c) => {
    const actives = await depot.listerActives(usager.id);
    const reservations = await Promise.all(
      actives.map(async (r): Promise<MaReservation> => ({ id: r.id, codeRetrait: r.codeRetrait, ...(await completer(catalogue, r)) })),
    );
    const compte: MonCompte = {
      prenom: usager.prenom,
      mediatheque: usager.mediatheque,
      plafond: PLAFOND_RESERVATIONS,
      reservations,
    };
    return c.json(compte);
  });

  routes.post('/reservations', async (c) => {
    const corps = await lireCorps(c);
    if (typeof corps?.livreId !== 'string' || typeof corps?.retraitId !== 'string') {
      return c.json({ error: 'Il faut un livre et une médiathèque de retrait.' }, 400);
    }

    const resultat = await reserver.executer({
      usagerId: usager.id,
      documentId: corps.livreId,
      retraitId: corps.retraitId,
      quantite: corps.quantite ?? 1,
    });
    if (resultat.accepte) return c.json({ numero: resultat.numero }, 201);

    switch (resultat.raison) {
      case 'limite-atteinte':
        return c.json({ error: `Vous avez déjà ${PLAFOND_RESERVATIONS} réservations actives, le maximum autorisé.` }, 409);
      case 'stock-insuffisant':
        return c.json(
          {
            error:
              resultat.reste > 0
                ? `Il ne reste que ${resultat.reste} exemplaire${resultat.reste > 1 ? 's' : ''} de ce livre.`
                : "Il n'y a plus d'exemplaire disponible de ce livre.",
          },
          409,
        );
      case 'quantite-invalide':
        return c.json({ error: "Le nombre d'exemplaires doit être un entier, 1 au minimum." }, 400);
      case 'livre-inconnu':
        return c.json({ error: LIVRE_INCONNU }, 404);
      case 'mediatheque-inconnue':
        return c.json({ error: MEDIATHEQUE_INCONNUE }, 404);
    }
  });

  routes.patch('/reservations/:id', async (c) => {
    const corps = await lireCorps(c);
    if (typeof corps?.retraitId !== 'string') {
      return c.json({ error: 'Il faut une médiathèque de retrait.' }, 400);
    }
    const demande = { usagerId: usager.id, reservationId: c.req.param('id'), retraitId: corps.retraitId };
    return repondreGestion(c, await changerRetrait.executer(demande));
  });

  routes.delete('/reservations/:id', async (c) =>
    repondreGestion(c, await annuler.executer({ usagerId: usager.id, reservationId: c.req.param('id') })),
  );

  return routes;
}
