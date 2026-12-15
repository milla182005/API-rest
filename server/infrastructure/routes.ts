import { Hono, type Context } from 'hono';
import type { MaReservation, MonCompte, Retrait } from '../../shared/types';
import type { Catalogue, DepotReservations } from '../application/ports';
import type { AnnulerReservation, ChangerRetrait, ResultatGestion } from '../application/gerer-reservation';
import type { RechercherLivres } from '../application/rechercher-livres';
import type { ReserverDocument } from '../application/reserver-document';
import type { RetirerReservation } from '../application/retirer-reservation';
import { PLAFOND_RESERVATIONS } from '../domain/limite-reservations';
import type { Reservation } from '../domain/reservation';
import { lea } from './donnees';

type Dependances = {
  catalogue: Catalogue;
  depot: DepotReservations;
  rechercher: RechercherLivres;
  reserver: ReserverDocument;
  retirer: RetirerReservation;
  annuler: AnnulerReservation;
  changerRetrait: ChangerRetrait;
};

const MEDIATHEQUE_INCONNUE = "Cette médiathèque n'existe pas dans le réseau.";

function repondreGestion(c: Context, resultat: ResultatGestion) {
  if (resultat.ok) return c.json({ ok: true });
  const error =
    resultat.raison === 'reservation-inconnue' ? "Cette réservation n'existe pas ou a déjà été annulée." : MEDIATHEQUE_INCONNUE;
  return c.json({ error }, 404);
}

// Traduction entre HTTP et l'application : aucune règle métier ici.
export function creerApp({ catalogue, depot, rechercher, reserver, retirer, annuler, changerRetrait }: Dependances) {
  const app = new Hono().basePath('/api');

  app.get('/livres', async (c) =>
    c.json(
      await rechercher.executer({
        texte: c.req.query('q'),
        categorie: c.req.query('categorie'),
        mediathequeId: c.req.query('mediatheque'),
      }),
    ),
  );

  app.get('/mediatheques', async (c) => c.json(await catalogue.listerMediatheques()));

  app.get('/moi', async (c) => {
    const [actives, mediatheques] = await Promise.all([depot.listerActives(lea.id), catalogue.listerMediatheques()]);
    const reservations = await Promise.all(
      actives.map(
        async (r): Promise<MaReservation> => ({
          id: r.id,
          codeRetrait: r.codeRetrait,
          quantite: r.quantite,
          livre: (await catalogue.trouverLivre(r.documentId))!,
          retrait: mediatheques.find((m) => m.id === r.retraitId)!,
        }),
      ),
    );
    const compte: MonCompte = {
      prenom: lea.prenom,
      mediatheque: lea.mediatheque,
      plafond: PLAFOND_RESERVATIONS,
      reservations,
    };
    return c.json(compte);
  });

  app.post('/reservations', async (c) => {
    const corps = await c.req.json().catch(() => null);
    if (typeof corps?.livreId !== 'string' || typeof corps?.retraitId !== 'string') {
      return c.json({ error: 'Il faut un livre et une médiathèque de retrait.' }, 400);
    }

    const resultat = await reserver.executer({
      usagerId: lea.id,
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
        return c.json({ error: "Ce livre n'existe pas dans le réseau." }, 404);
      case 'mediatheque-inconnue':
        return c.json({ error: MEDIATHEQUE_INCONNUE }, 404);
    }
  });

  app.patch('/reservations/:id', async (c) => {
    const corps = await c.req.json().catch(() => null);
    if (typeof corps?.retraitId !== 'string') {
      return c.json({ error: 'Il faut une médiathèque de retrait.' }, 400);
    }
    const demande = { usagerId: lea.id, reservationId: c.req.param('id'), retraitId: corps.retraitId };
    return repondreGestion(c, await changerRetrait.executer(demande));
  });

  app.delete('/reservations/:id', async (c) =>
    repondreGestion(c, await annuler.executer({ usagerId: lea.id, reservationId: c.req.param('id') })),
  );

  // Guichet. À protéger par une connexion du personnel quand il y en aura une.
  async function decrireRetrait(r: Reservation): Promise<Retrait> {
    const [livre, mediatheques] = await Promise.all([
      catalogue.trouverLivre(r.documentId),
      catalogue.listerMediatheques(),
    ]);
    return {
      livre: livre!,
      quantite: r.quantite,
      retrait: mediatheques.find((m) => m.id === r.retraitId)!,
      statut: r.statut,
    };
  }
  const CODE_INCONNU = 'Aucune réservation ne correspond à ce code.';

  app.get('/retraits/:code', async (c) => {
    const reservation = await depot.trouverParCode(c.req.param('code'));
    return reservation ? c.json(await decrireRetrait(reservation)) : c.json({ error: CODE_INCONNU }, 404);
  });

  app.post('/retraits/:code', async (c) => {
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

  app.notFound((c) => c.json({ error: 'Introuvable' }, 404));
  app.onError((err, c) => {
    console.error(err);
    return c.json({ error: 'Erreur interne' }, 500);
  });

  return app;
}
