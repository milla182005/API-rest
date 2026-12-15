import type { Context } from 'hono';
import type { Mediatheque } from '../../../shared/types';
import type { AnnulerReservation, ChangerRetrait } from '../../application/gerer-reservation';
import type { NoterLivre } from '../../application/noter-livre';
import type { Catalogue, DepotReservations, Journal } from '../../application/ports';
import type { RechercherLivres } from '../../application/rechercher-livres';
import type { ReserverDocument } from '../../application/reserver-document';
import type { RetirerReservation } from '../../application/retirer-reservation';
import type { Reservation } from '../../domain/reservation';

/** Le cas d'usage, ou le même entouré du journal. */
type Executer<C extends { executer: unknown }> = Pick<C, 'executer'>;

/** Tout ce que les routes utilisent. Fourni par server/composition.ts. */
export type Dependances = {
  journal: Journal;
  /** Usager connecté : fixe tant qu'il n'y a pas d'authentification. */
  usager: { id: string; prenom: string; mediatheque: Mediatheque };
  catalogue: Catalogue;
  depot: DepotReservations;
  rechercher: Executer<RechercherLivres>;
  noter: Executer<NoterLivre>;
  reserver: Executer<ReserverDocument>;
  retirer: Executer<RetirerReservation>;
  annuler: Executer<AnnulerReservation>;
  changerRetrait: Executer<ChangerRetrait>;
};

export const LIVRE_INCONNU = "Ce livre n'existe pas dans le réseau.";
export const MEDIATHEQUE_INCONNUE = "Cette médiathèque n'existe pas dans le réseau.";

/** Corps JSON de la requête, ou null s'il est absent ou illisible. */
export const lireCorps = (c: Context) => c.req.json().catch(() => null);

/** Une réservation ne connaît que des identifiants : on y joint le livre et le lieu. */
export async function completer(catalogue: Catalogue, r: Reservation) {
  const [livre, mediatheques] = await Promise.all([catalogue.trouverLivre(r.documentId), catalogue.listerMediatheques()]);
  return { livre: livre!, quantite: r.quantite, retrait: mediatheques.find((m) => m.id === r.retraitId)! };
}
