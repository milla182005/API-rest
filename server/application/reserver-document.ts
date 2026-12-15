import { peutReserver } from '../domain/limite-reservations';
import { Reservation, quantiteValide, type DemandeReservation } from '../domain/reservation';
import { exemplairesDisponibles } from '../domain/stock';
import type { Catalogue, Transaction } from './ports';

export type ResultatReservation =
  | { accepte: true; numero: string }
  | { accepte: false; raison: 'quantite-invalide' | 'livre-inconnu' | 'mediatheque-inconnue' | 'limite-atteinte' }
  | { accepte: false; raison: 'stock-insuffisant'; reste: number };

export class ReserverDocument {
  constructor(
    private readonly catalogue: Catalogue,
    private readonly transaction: Transaction,
  ) {}

  async executer(demande: DemandeReservation): Promise<ResultatReservation> {
    const { usagerId, documentId, retraitId, quantite } = demande;
    if (!quantiteValide(quantite)) return { accepte: false, raison: 'quantite-invalide' };

    const livre = await this.catalogue.trouverLivre(documentId);
    if (!livre) return { accepte: false, raison: 'livre-inconnu' };

    const mediatheques = await this.catalogue.listerMediatheques();
    if (!mediatheques.some((m) => m.id === retraitId)) return { accepte: false, raison: 'mediatheque-inconnue' };

    // D'un seul tenant : sinon deux demandes simultanées comptent quatre chacune et passent toutes les deux.
    return this.transaction.executer(async (depot) => {
      const nombre = await depot.compterActives(usagerId); // 1. compter
      const sortis = (await depot.compterExemplairesSortis([documentId])).get(documentId) ?? 0;

      if (!peutReserver(nombre)) return { accepte: false, raison: 'limite-atteinte' }; // 2. décider
      const disponibles = exemplairesDisponibles(livre.exemplaires, sortis);
      if (quantite > disponibles) return { accepte: false, raison: 'stock-insuffisant', reste: disponibles };

      const reservation = Reservation.creer(demande);
      await depot.enregistrer(reservation); // 3. enregistrer
      return { accepte: true, numero: reservation.id };
    });
  }
}
