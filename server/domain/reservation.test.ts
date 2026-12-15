import { describe, expect, it } from 'vitest';
import { Reservation } from './reservation';

const nouvelle = (quantite?: number) => new Reservation('lea', 'l1', 'tilleuls', quantite);

describe('Reservation', () => {
  it('naît active, pour un exemplaire, et occupe le stock', () => {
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

  it('a un code de retrait sans caractères ambigus, différent à chaque fois', () => {
    const codes = Array.from({ length: 200 }, () => nouvelle().codeRetrait);
    for (const code of codes) expect(code).toMatch(/^[A-HJKMNP-Z2-9]{8}$/);
    expect(new Set(codes).size).toBe(200);
  });
});
