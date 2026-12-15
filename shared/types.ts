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

export const NOTE_MAX = 5;

/** Les notes d'un livre, en étoiles. La moyenne vaut 0 tant que personne n'a noté. */
export type Avis = { moyenne: number; nombre: number; maNote: number | null };

/** Un livre du catalogue, avec les exemplaires encore réservables et les avis. */
export type LivreDisponible = Livre & { disponibles: number; avis: Avis };

export type StatutReservation = 'active' | 'annulee' | 'retiree';

/** Ce que voit le guichet en présentant un code de retrait. */
export type Retrait = {
  livre: Livre;
  quantite: number;
  retrait: Mediatheque;
  statut: StatutReservation;
};

export type MaReservation = {
  id: string;
  codeRetrait: string;
  quantite: number;
  livre: Livre;
  retrait: Mediatheque;
};

export type MonCompte = {
  prenom: string;
  mediatheque: Mediatheque;
  plafond: number;
  reservations: MaReservation[];
};
