import type { Livre, Mediatheque } from '../../shared/types';
import type { Reservation } from '../domain/reservation';

// Ports sortants : ce dont l'application a besoin, sans savoir d'où ça vient.

export interface DepotReservations {
  /** Nombre d'exemplaires réservés et actifs de cet usager */
  compterActives(usagerId: string): Promise<number>;
  /** Nombre d'exemplaires de ce livre réservés et actifs, tous usagers confondus */
  compterExemplairesReserves(documentId: string): Promise<number>;
  listerActives(usagerId: string): Promise<Reservation[]>;
  /** Ajoute la réservation, ou la met à jour si elle existe déjà. */
  enregistrer(reservation: Reservation): Promise<void>;
}

/** Chaque critère absent ou vide laisse tout passer. */
export type CriteresRecherche = { texte?: string; categorie?: string; mediathequeId?: string };

export interface Catalogue {
  rechercher(criteres: CriteresRecherche): Promise<Livre[]>;
  trouverLivre(id: string): Promise<Livre | undefined>;
  listerMediatheques(): Promise<Mediatheque[]>;
}
