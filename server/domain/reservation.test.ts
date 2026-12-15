import { describe, expect, it } from 'vitest';
import { Reservation } from './reservation';

const nouvelle = (quantite = 1) => Reservation.creer({ usagerId: 'lea', documentId: 'l1', retraitId: 'tilleuls', quantite });

describe('Reservation', () => {
  it('naît active et occupe le stock', () => {
    expect(nouvelle()).toMatchObject({ statut: 'active', active: true, occupeStock: true, quantite: 1 });
  });

  it('annulée, elle rend les exemplaires ; retirée, elle les garde', () => {
    const annulee = nouvelle();
    annulee.annuler();
    expect(annulee).toMatchObject({ active: false, occupeStock: false });

    const retiree = nouvelle();
    retiree.retirer();
    expect(retiree).toMatchObject({ active: false, occupeStock: true });
  });

  it.each(['annuler', 'retirer'] as const)('ne change plus après %s', (fin) => {
    const reservation = nouvelle();
    reservation[fin]();
    const { statut } = reservation;

    expect(() => reservation.annuler()).toThrow();
    expect(() => reservation.retirer()).toThrow();
    expect(() => reservation.changerRetrait('gare')).toThrow();
    expect(reservation).toMatchObject({ statut, retraitId: 'tilleuls' });
  });

  it.each([0, -1, 1.5, Number.NaN])('ne peut pas naître avec la quantité %s', (quantite) => {
    expect(() => nouvelle(quantite)).toThrow();
  });

  it('se relit à l’identique depuis son état, sans nouvel identifiant ni nouveau code', () => {
    const reservation = nouvelle(2);
    reservation.changerRetrait('gare');
    reservation.retirer();
    const relue = Reservation.restaurer(reservation.etat);
    expect(relue.etat).toEqual(reservation.etat);
    expect(relue).toMatchObject({ id: reservation.id, codeRetrait: reservation.codeRetrait, statut: 'retiree', retraitId: 'gare' });
  });

  it('a un code de retrait sans caractères ambigus, différent à chaque fois', () => {
    const codes = Array.from({ length: 200 }, () => nouvelle().codeRetrait);
    for (const code of codes) expect(code).toMatch(/^[A-HJKMNP-Z2-9]{8}$/);
    expect(new Set(codes).size).toBe(200);
  });
});
