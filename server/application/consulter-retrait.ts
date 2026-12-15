import { completerReservations, type ReservationComplete } from './completer-reservations';
import type { Catalogue, DepotReservations } from './ports';

export type ResultatConsultation = ({ ok: true } & ReservationComplete) | { ok: false; raison: 'code-inconnu' };

/** Au guichet : ce qu'il faut remettre pour ce code, ou pourquoi il ne sert plus. */
export class ConsulterRetrait {
  constructor(
    private readonly depot: DepotReservations,
    private readonly catalogue: Catalogue,
  ) {}

  async executer(code: string): Promise<ResultatConsultation> {
    const reservation = await this.depot.trouverParCode(code);
    if (!reservation) return { ok: false, raison: 'code-inconnu' };
    const [complete] = await completerReservations(this.catalogue, [reservation]);
    return { ok: true, ...complete };
  }
}
