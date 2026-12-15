import { peutReserver } from '../domain/limite-reservations';
import { Reservation } from '../domain/reservation';
import type { Catalogue, DepotReservations } from './ports';

export type DemandeReservation = { usagerId: string; documentId: string; retraitId: string };

export type ResultatReservation =
  | { accepte: true; numero: string }
  | { accepte: false; raison: 'livre-inconnu' | 'mediatheque-inconnue' | 'limite-atteinte' };

export class ReserverDocument {
  constructor(
    private readonly depot: DepotReservations,
    private readonly catalogue: Catalogue,
  ) {}

  async executer({ usagerId, documentId, retraitId }: DemandeReservation): Promise<ResultatReservation> {
    if (!(await this.catalogue.trouverLivre(documentId))) return { accepte: false, raison: 'livre-inconnu' };

    const mediatheques = await this.catalogue.listerMediatheques();
    if (!mediatheques.some((m) => m.id === retraitId)) return { accepte: false, raison: 'mediatheque-inconnue' };

    const nombre = await this.depot.compterActives(usagerId); // 1. compter
    if (!peutReserver(nombre)) return { accepte: false, raison: 'limite-atteinte' }; // 2. décider

    const reservation = new Reservation(usagerId, documentId, retraitId);
    await this.depot.enregistrer(reservation); // 3. enregistrer
    return { accepte: true, numero: reservation.id };
  }
}
