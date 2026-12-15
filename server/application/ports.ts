import type { Avis, Livre, Mediatheque } from '../../shared/types';
import type { Reservation } from '../domain/reservation';

// Ports sortants : ce dont l'application a besoin, sans savoir d'où ça vient.

/** Rend des réservations détachées : une modification n'existe pour les autres qu'après `enregistrer`. */
export interface DepotReservations {
  compterActives(usagerId: string): Promise<number>;
  /** Exemplaires réservés ou emportés de ces livres, tous usagers confondus (absent = aucun). En une seule requête. */
  compterExemplairesSortis(documentIds: string[]): Promise<Map<string, number>>;
  trouverParCode(codeRetrait: string): Promise<Reservation | undefined>;
  listerActives(usagerId: string): Promise<Reservation[]>;
  /** Ajoute la réservation, ou la met à jour si elle existe déjà. */
  enregistrer(reservation: Reservation): Promise<void>;
}

export type Note = { usagerId: string; documentId: string; etoiles: number };

export interface DepotNotes {
  /** Remplace la note que cet usager avait déjà donnée à ce livre. */
  enregistrer(note: Note): Promise<void>;
  /** Avis sur ces livres, vus par cet usager (absent = aucune note). En une seule requête. */
  resumer(documentIds: string[], usagerId: string): Promise<Map<string, Avis>>;
}

/**
 * Lire puis écrire des réservations d'un seul tenant. Le travail reçoit le dépôt lié à la transaction et n'utilise que lui.
 * Deux travaux simultanés donnent le même résultat que l'un après l'autre (avec PostgreSQL : SERIALIZABLE et nouvel essai,
 * ou un verrou par usager et par livre). Si le travail échoue, rien n'est enregistré.
 */
export interface Transaction {
  executer<T>(travail: (depot: DepotReservations) => Promise<T>): Promise<T>;
}

export type Details = Record<string, unknown>;

/** Trace ce qui se passe pour comprendre après coup. Un événement se lit seul, les détails servent à filtrer. */
export interface Journal {
  debug(evenement: string, details?: Details): void;
  info(evenement: string, details?: Details): void;
  warn(evenement: string, details?: Details): void;
  error(evenement: string, details?: Details): void;
}

/** Chaque critère absent ou vide laisse tout passer. */
export type CriteresRecherche = { texte?: string; categorie?: string; mediathequeId?: string };

export interface Catalogue {
  rechercher(criteres: CriteresRecherche): Promise<Livre[]>;
  trouverLivre(id: string): Promise<Livre | undefined>;
  /** Les livres de ces identifiants, en une seule requête. */
  trouverLivres(ids: string[]): Promise<Livre[]>;
  listerMediatheques(): Promise<Mediatheque[]>;
}
