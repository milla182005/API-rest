import { PLAFOND_RESERVATIONS, peutReserver } from '../domain/limite-reservations';
import { Reservation } from '../domain/reservation';
import { exemplairesDisponibles } from '../domain/stock';
import type { Catalogue, DepotReservations } from './ports';

export type DemandeReservation = { usagerId: string; documentId: string; retraitId: string; quantite: number };

export type ResultatReservation =
  | { accepte: true; numero: string }
  | { accepte: false; raison: 'quantite-invalide' | 'livre-inconnu' | 'mediatheque-inconnue' }
  /** `reste` : ce que l'usager pouvait encore demander */
  | { accepte: false; raison: 'limite-atteinte' | 'stock-insuffisant'; reste: number };

export class ReserverDocument {
  constructor(
    private readonly depot: DepotReservations,
    private readonly catalogue: Catalogue,
  ) {}

  async executer(demande: DemandeReservation): Promise<ResultatReservation> {
    const { usagerId, documentId, retraitId, quantite } = demande;
    if (!Number.isInteger(quantite) || quantite < 1) return { accepte: false, raison: 'quantite-invalide' };

    const livre = await this.catalogue.trouverLivre(documentId);
    if (!livre) return { accepte: false, raison: 'livre-inconnu' };

    const mediatheques = await this.catalogue.listerMediatheques();
    if (!mediatheques.some((m) => m.id === retraitId)) return { accepte: false, raison: 'mediatheque-inconnue' };

    const nombre = await this.depot.compterActives(usagerId); // 1. compter
    const reserves = await this.depot.compterExemplairesReserves(documentId);

    if (!peutReserver(nombre, quantite)) {
      return { accepte: false, raison: 'limite-atteinte', reste: PLAFOND_RESERVATIONS - nombre }; // 2. décider
    }
    const disponibles = exemplairesDisponibles(livre.exemplaires, reserves);
    if (quantite > disponibles) return { accepte: false, raison: 'stock-insuffisant', reste: disponibles };

    const reservation = new Reservation(usagerId, documentId, retraitId, quantite);
    await this.depot.enregistrer(reservation); // 3. enregistrer
    return { accepte: true, numero: reservation.id };
  }
}
