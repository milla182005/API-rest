import { beforeEach, describe, expect, it } from 'vitest';
import { CatalogueEnMemoire } from '../infrastructure/memoire/catalogue-en-memoire';
import { DepotReservationsEnMemoire } from '../infrastructure/memoire/depot-reservations-en-memoire';
import { TransactionEnMemoire } from '../infrastructure/memoire/transaction-en-memoire';
import { reservationExemple } from '../infrastructure/memoire/reservation-exemple';
import { ReserverDocument } from './reserver-document';

describe('ReserverDocument', () => {
  let depot: DepotReservationsEnMemoire;
  let reserver: ReserverDocument;

  beforeEach(() => {
    // Léa : quatre réservations actives et une annulée
    depot = new DepotReservationsEnMemoire([
      ...['l1', 'l2', 'l3', 'l4'].map((livre) => reservationExemple('lea', livre, 'tilleuls')),
      reservationExemple('lea', 'l5', 'tilleuls', 1, 'annulee'),
    ]);
    reserver = new ReserverDocument(new CatalogueEnMemoire(), new TransactionEnMemoire(depot));
  });

  it('accepte le premier livre de Léa, puis refuse le second', async () => {
    const premier = await reserver.executer({ usagerId: 'lea', documentId: 'l6', retraitId: 'tilleuls', quantite: 1 });
    expect(premier.accepte).toBe(true);
    expect(await depot.compterActives('lea')).toBe(5);

    const second = await reserver.executer({ usagerId: 'lea', documentId: 'l7', retraitId: 'tilleuls', quantite: 1 });
    expect(second).toEqual({ accepte: false, raison: 'limite-atteinte' });
    expect(await depot.compterActives('lea')).toBe(5);
  });

  it("n'enregistre rien si le livre ou la médiathèque n'existe pas", async () => {
    expect(await reserver.executer({ usagerId: 'lea', documentId: 'absent', retraitId: 'tilleuls', quantite: 1 })).toEqual({
      accepte: false,
      raison: 'livre-inconnu',
    });
    expect(await reserver.executer({ usagerId: 'lea', documentId: 'l6', retraitId: 'absente', quantite: 1 })).toEqual({
      accepte: false,
      raison: 'mediatheque-inconnue',
    });
    expect(await depot.compterActives('lea')).toBe(4);
  });

  it('accepte deux réservations du même livre, chacune comptant pour une quelle que soit la quantité', async () => {
    const vide = new DepotReservationsEnMemoire();
    const cas = new ReserverDocument(new CatalogueEnMemoire(), new TransactionEnMemoire(vide));
    const demande = { usagerId: 'lea', documentId: 'l9', retraitId: 'tilleuls' }; // 5 exemplaires

    expect((await cas.executer({ ...demande, quantite: 4 })).accepte).toBe(true);
    expect((await cas.executer({ ...demande, quantite: 1 })).accepte).toBe(true);
    expect(await vide.compterActives('lea')).toBe(2);
    expect(await cas.executer({ ...demande, quantite: 1 })).toEqual({ accepte: false, raison: 'stock-insuffisant', reste: 0 });
  });

  it('refuse plus que le stock, en comptant les réservations des autres', async () => {
    const autres = new DepotReservationsEnMemoire([reservationExemple('sam', 'l3', 'gare')]); // 2 exemplaires
    const cas = new ReserverDocument(new CatalogueEnMemoire(), new TransactionEnMemoire(autres));
    const demande = { usagerId: 'lea', documentId: 'l3', retraitId: 'tilleuls' };

    expect(await cas.executer({ ...demande, quantite: 2 })).toEqual({ accepte: false, raison: 'stock-insuffisant', reste: 1 });
    expect((await cas.executer({ ...demande, quantite: 1 })).accepte).toBe(true);
  });

  it.each([0, -1, 1.5, Number.NaN])('refuse la quantité %s', async (quantite) => {
    const resultat = await reserver.executer({ usagerId: 'lea', documentId: 'l6', retraitId: 'tilleuls', quantite });
    expect(resultat).toEqual({ accepte: false, raison: 'quantite-invalide' });
  });

  it('tient la limite et le stock quand les demandes arrivent en même temps', async () => {
    const demandes = ['l6', 'l7', 'l8', 'l9'].map((documentId) =>
      reserver.executer({ usagerId: 'lea', documentId, retraitId: 'tilleuls', quantite: 1 }),
    );
    expect((await Promise.all(demandes)).filter((r) => r.accepte)).toHaveLength(1);
    expect(await depot.compterActives('lea')).toBe(5);

    const { exemplaires } = (await new CatalogueEnMemoire().trouverLivre('l10'))!;
    const usagers = Array.from({ length: exemplaires + 3 }, (_, i) =>
      reserver.executer({ usagerId: `usager-${i}`, documentId: 'l10', retraitId: 'tilleuls', quantite: 1 }),
    );
    expect((await Promise.all(usagers)).filter((r) => r.accepte)).toHaveLength(exemplaires);
  });
});
