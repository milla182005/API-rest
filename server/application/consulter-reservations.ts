import { completerReservations, type ReservationComplete } from './completer-reservations';
import type { Catalogue, DepotReservations } from './ports';

/** Les réservations actives d'un usager. */
export class ConsulterReservations {
  constructor(
    private readonly depot: DepotReservations,
    private readonly catalogue: Catalogue,
  ) {}

  async executer(usagerId: string): Promise<ReservationComplete[]> {
    return completerReservations(this.catalogue, await this.depot.listerActives(usagerId));
  }
}
