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
  /** Nombre d'exemplaires que possède le réseau */
  exemplaires: number;
  mediatheque: Mediatheque;
};

/** Un livre du catalogue, avec les exemplaires encore réservables. */
export type LivreDisponible = Livre & { disponibles: number };

export type MaReservation = {
  id: string;
  quantite: number;
  livre: Livre;
  retrait: Mediatheque;
};

export type MonCompte = {
  prenom: string;
  mediatheque: Mediatheque;
  plafond: number;
  /** Places utilisées : chaque exemplaire réservé en prend une */
  placesPrises: number;
  reservations: MaReservation[];
};
