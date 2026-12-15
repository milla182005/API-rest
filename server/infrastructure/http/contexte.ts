import type { Context } from 'hono';
import type { Mediatheque } from '../../../shared/types';
import type { AnnulerReservation } from '../../application/annuler-reservation';
import type { ChangerRetrait } from '../../application/changer-retrait';
import type { NoterLivre } from '../../application/noter-livre';
import type { ConsulterReservations } from '../../application/consulter-reservations';
import type { ConsulterRetrait } from '../../application/consulter-retrait';
import type { ListerMediatheques } from '../../application/lister-mediatheques';
import type { Journal } from '../../application/ports';
import type { RechercherLivres } from '../../application/rechercher-livres';
import type { ReserverDocument } from '../../application/reserver-document';
import type { RetirerReservation } from '../../application/retirer-reservation';

/** Le cas d'usage, ou le même entouré du journal. */
type Executer<C extends { executer: unknown }> = Pick<C, 'executer'>;

/** Tout ce que les routes utilisent. Fourni par server/composition.ts. */
export type Dependances = {
  journal: Journal;
  /** Usager connecté : fixe tant qu'il n'y a pas d'authentification. */
  usager: { id: string; prenom: string; mediatheque: Mediatheque };
  mediatheques: Executer<ListerMediatheques>;
  rechercher: Executer<RechercherLivres>;
  noter: Executer<NoterLivre>;
  mesReservations: Executer<ConsulterReservations>;
  reserver: Executer<ReserverDocument>;
  consulterRetrait: Executer<ConsulterRetrait>;
  retirer: Executer<RetirerReservation>;
  annuler: Executer<AnnulerReservation>;
  changerRetrait: Executer<ChangerRetrait>;
};

export const LIVRE_INCONNU = "Ce livre n'existe pas dans le réseau.";
export const MEDIATHEQUE_INCONNUE = "Cette médiathèque n'existe pas dans le réseau.";

/** Corps JSON de la requête, ou null s'il est absent ou illisible. */
export const lireCorps = (c: Context) => c.req.json().catch(() => null);
