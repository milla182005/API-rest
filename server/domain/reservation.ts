import { randomUUID } from 'node:crypto';

export class Reservation {
  readonly id = randomUUID();

  constructor(
    readonly usagerId: string,
    readonly documentId: string,
    private _retraitId: string,
    readonly quantite = 1,
    private _active = true,
  ) {}

  /** Médiathèque où l'usager vient chercher le livre */
  get retraitId() {
    return this._retraitId;
  }

  get active() {
    return this._active;
  }

  changerRetrait(retraitId: string) {
    this._retraitId = retraitId;
  }

  /** La fiche reste identifiable, mais ne compte plus dans la limite. */
  annuler() {
    this._active = false;
  }
}
