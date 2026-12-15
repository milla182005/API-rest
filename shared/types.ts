// Ce qui circule entre l'API et le front.

export type Mediatheque = { id: string; nom: string };

export const CATEGORIES = [
  'Romans',
  'Aventure',
  'Policier',
  'Science-fiction',
  'Bande dessinée',
  'Jeunesse',
  'Récits de vie',
] as const;
export type Categorie = (typeof CATEGORIES)[number];

export type Livre = {
  id: string;
  titre: string;
  auteur: string;
  categorie: Categorie;
  /** Année de première publication */
  annee: number;
  resume: string;
  mediatheque: Mediatheque;
};

export type MaReservation = {
  id: string;
  livre: Livre;
  retrait: Mediatheque;
};

export type MonCompte = {
  prenom: string;
  mediatheque: Mediatheque;
  plafond: number;
  reservations: MaReservation[];
};
