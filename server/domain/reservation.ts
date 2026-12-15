import { randomInt, randomUUID } from 'node:crypto';

// Sans 0/O ni 1/I/L : le code peut être dicté ou recopié au guichet.
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const genererCode = () => Array.from({ length: 8 }, () => ALPHABET[randomInt(ALPHABET.length)]).join('');

export type StatutReservation = 'active' | 'annulee' | 'retiree';

export type DemandeReservation = { usagerId: string; documentId: string; retraitId: string; quantite: number };

/** Tout ce qu'il faut conserver pour retrouver une réservation à l'identique. */
export type EtatReservation = DemandeReservation & { id: string; codeRetrait: string; statut: StatutReservation };

export const quantiteValide = (quantite: number) => Number.isInteger(quantite) && quantite >= 1;

export class Reservation {
  readonly id: string;
  /** Présenté au guichet (QR code) pour récupérer les livres */
  readonly codeRetrait: string;
  readonly usagerId: string;
  readonly documentId: string;
  readonly quantite: number;
  private _retraitId: string;
  private _statut: StatutReservation;

  private constructor(etat: EtatReservation) {
    this.id = etat.id;
    this.codeRetrait = etat.codeRetrait;
    this.usagerId = etat.usagerId;
    this.documentId = etat.documentId;
    this.quantite = etat.quantite;
    this._retraitId = etat.retraitId;
    this._statut = etat.statut;
  }

  /** Nouvelle réservation : active, avec son propre identifiant et son propre code. */
  static creer({ usagerId, documentId, retraitId, quantite }: DemandeReservation) {
    if (!quantiteValide(quantite)) throw new Error(`Quantité invalide : ${quantite}.`);
    return new Reservation({ id: randomUUID(), codeRetrait: genererCode(), usagerId, documentId, retraitId, quantite, statut: 'active' });
  }

  /** Réservation déjà enregistrée, relue telle quelle par un dépôt. */
  static restaurer(etat: EtatReservation) {
    return new Reservation(etat);
  }

  /** Copie à enregistrer : la modifier ne change pas la réservation. */
  get etat(): EtatReservation {
    const { id, codeRetrait, usagerId, documentId, retraitId, quantite, statut } = this;
    return { id, codeRetrait, usagerId, documentId, retraitId, quantite, statut };
  }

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
    this.exigerActive();
    this._retraitId = retraitId;
  }

  /** La fiche reste identifiable, mais ne compte plus dans la limite. */
  annuler() {
    this.exigerActive();
    this._statut = 'annulee';
  }

  /** L'usager est reparti avec les livres. */
  retirer() {
    this.exigerActive();
    this._statut = 'retiree';
  }

  /** Annulée ou retirée, une réservation ne change plus. */
  private exigerActive() {
    if (!this.active) throw new Error(`Réservation ${this._statut} : elle ne peut plus changer.`);
  }
}
