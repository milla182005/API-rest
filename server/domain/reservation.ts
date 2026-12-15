import { randomInt, randomUUID } from 'node:crypto';
import type { StatutReservation } from '../../shared/types';

// Sans 0/O ni 1/I/L : le code peut être dicté ou recopié au guichet.
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const genererCode = () => Array.from({ length: 8 }, () => ALPHABET[randomInt(ALPHABET.length)]).join('');

export class Reservation {
  readonly id = randomUUID();
  /** Présenté au guichet (QR code) pour récupérer les livres */
  readonly codeRetrait = genererCode();

  constructor(
    readonly usagerId: string,
    readonly documentId: string,
    private _retraitId: string,
    readonly quantite = 1,
    private _statut: StatutReservation = 'active',
  ) {}

  /** Médiathèque où l'usager vient chercher le livre */
  get retraitId() {
    return this._retraitId;
  }

  get statut() {
    return this._statut;
  }

  /** Seules les réservations actives comptent dans la limite. */
  get active() {
    return this._statut === 'active';
  }

  /** Réservés ou déjà emportés, les exemplaires ne sont plus disponibles. */
  get occupeStock() {
    return this._statut !== 'annulee';
  }

  changerRetrait(retraitId: string) {
    this._retraitId = retraitId;
  }

  /** La fiche reste identifiable, mais ne compte plus dans la limite. */
  annuler() {
    this._statut = 'annulee';
  }

  /** L'usager est reparti avec les livres. */
  retirer() {
    this._statut = 'retiree';
  }
}
