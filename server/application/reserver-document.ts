import { peutReserver } from '../domain/limite-reservations';
import { Reservation } from '../domain/reservation';
import { exemplairesDisponibles } from '../domain/stock';
import type { Catalogue, DepotReservations, Transaction } from './ports';

export type DemandeReservation = { usagerId: string; documentId: string; retraitId: string; quantite: number };

export type ResultatReservation =
  | { accepte: true; numero: string }
  | { accepte: false; raison: 'quantite-invalide' | 'livre-inconnu' | 'mediatheque-inconnue' | 'limite-atteinte' }
  | { accepte: false; raison: 'stock-insuffisant'; reste: number };

export class ReserverDocument {
  constructor(
    private readonly depot: DepotReservations,
    private readonly catalogue: Catalogue,
    private readonly transaction: Transaction,
  ) {}

  async executer(demande: DemandeReservation): Promise<ResultatReservation> {
    const { usagerId, documentId, retraitId, quantite } = demande;
    if (!Number.isInteger(quantite) || quantite < 1) return { accepte: false, raison: 'quantite-invalide' };

    const livre = await this.catalogue.trouverLivre(documentId);
    if (!livre) return { accepte: false, raison: 'livre-inconnu' };

    const mediatheques = await this.catalogue.listerMediatheques();
    if (!mediatheques.some((m) => m.id === retraitId)) return { accepte: false, raison: 'mediatheque-inconnue' };

    // D'un seul tenant : sinon deux demandes simultanées comptent quatre chacune et passent toutes les deux.
    return this.transaction.executer(async () => {
      const nombre = await this.depot.compterActives(usagerId); // 1. compter
      const sortis = (await this.depot.compterExemplairesSortis([documentId])).get(documentId) ?? 0;

      if (!peutReserver(nombre)) return { accepte: false, raison: 'limite-atteinte' }; // 2. décider
      const disponibles = exemplairesDisponibles(livre.exemplaires, sortis);
      if (quantite > disponibles) return { accepte: false, raison: 'stock-insuffisant', reste: disponibles };

      const reservation = new Reservation(usagerId, documentId, retraitId, quantite);
      await this.depot.enregistrer(reservation); // 3. enregistrer
      return { accepte: true, numero: reservation.id };
    });
  }
}
