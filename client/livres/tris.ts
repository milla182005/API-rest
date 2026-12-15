import type { LivreDisponible } from '../../shared/types';

type Tri = { libelle: string; comparer: (a: LivreDisponible, b: LivreDisponible) => number };

/** Tris proposés dans le catalogue. En ajouter un ici suffit pour qu'il apparaisse dans la liste. */
export const TRIS: Record<string, Tri> = {
  titre: { libelle: 'Titre', comparer: (a, b) => a.titre.localeCompare(b.titre, 'fr') },
  auteur: { libelle: 'Auteur', comparer: (a, b) => a.auteur.localeCompare(b.auteur, 'fr') },
  note: { libelle: 'Mieux notés', comparer: (a, b) => b.avis.moyenne - a.avis.moyenne || b.avis.nombre - a.avis.nombre },
  recent: { libelle: 'Plus récents', comparer: (a, b) => b.annee - a.annee },
  ancien: { libelle: 'Plus anciens', comparer: (a, b) => a.annee - b.annee },
};
export const TRI_PAR_DEFAUT = 'titre';
