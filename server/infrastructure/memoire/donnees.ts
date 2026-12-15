import type { Categorie, Livre, Mediatheque } from '../../../shared/types';
import type { Note } from '../../application/ports';
import type { Reservation } from '../../domain/reservation';
import { reservationExemple } from './reservation-exemple';

// Fausses données, en attendant une vraie base. Tout repart de zéro au redémarrage du serveur.

export const mediatheques: Mediatheque[] = [
  { id: 'tilleuls', nom: 'Les Tilleuls' },
  { id: 'gare', nom: 'Quartier Gare' },
  { id: 'moulin', nom: 'Le Moulin' },
  { id: 'centre', nom: 'Centre-Ville' },
  { id: 'lac', nom: 'Rive du Lac' },
  { id: 'coteaux', nom: 'Les Coteaux' },
  { id: 'verger', nom: 'Le Verger' },
  { id: 'halle', nom: 'La Halle' },
  { id: 'pont-neuf', nom: 'Pont-Neuf' },
];

const livre = (
  id: string,
  titre: string,
  auteur: string,
  categorie: Categorie,
  annee: number,
  exemplaires: number,
  mediathequeId: string,
  resume: string,
): Livre => ({
  id,
  titre,
  auteur,
  categorie,
  annee,
  exemplaires,
  resume,
  mediatheque: mediatheques.find((m) => m.id === mediathequeId)!,
});

// prettier-ignore
export const livres: Livre[] = [
  livre('l1', 'L’Étranger', 'Albert Camus', 'Romans', 1942, 3, 'centre', 'À Alger, Meursault tue un homme sur une plage. Son procès juge surtout son indifférence.'),
  livre('l2', 'Persepolis', 'Marjane Satrapi', 'Bande dessinée', 2000, 4, 'gare', 'Une enfance à Téhéran pendant la révolution iranienne, racontée en noir et blanc.'),
  livre('l3', 'La Horde du Contrevent', 'Alain Damasio', 'Science-fiction', 2004, 2, 'halle', 'Un groupe d’élite remonte à pied un monde balayé par le vent, pour en trouver l’origine.'),
  livre('l4', 'Les Années', 'Annie Ernaux', 'Récits de vie', 2008, 3, 'moulin', 'Une vie de femme et celle de toute une société, de l’après-guerre aux années 2000.'),
  livre('l5', 'Germinal', 'Émile Zola', 'Romans', 1885, 5, 'coteaux', 'Dans les mines du Nord, Étienne Lantier pousse les ouvriers affamés à la grève.'),
  livre('l6', 'Le Comte de Monte-Cristo', 'Alexandre Dumas', 'Aventure', 1844, 4, 'lac', 'Emprisonné à tort, Edmond Dantès s’évade, fait fortune et prépare sa vengeance.'),
  livre('l7', 'Vingt mille lieues sous les mers', 'Jules Verne', 'Aventure', 1870, 1, 'pont-neuf', 'Trois hommes parcourent les océans à bord du Nautilus, retenus par le capitaine Nemo.'),
  livre('l8', 'Mémoires d’Hadrien', 'Marguerite Yourcenar', 'Romans', 1951, 2, 'verger', 'Au soir de sa vie, l’empereur Hadrien écrit à son successeur et fait le bilan de son règne.'),
  livre('l9', 'Le Petit Prince', 'Antoine de Saint-Exupéry', 'Jeunesse', 1943, 5, 'tilleuls', 'Un aviateur en panne dans le désert rencontre un enfant venu d’une autre planète.'),
  livre('l10', 'Bonjour tristesse', 'Françoise Sagan', 'Romans', 1954, 3, 'centre', 'Un été sur la Côte d’Azur, Cécile, dix-sept ans, complote contre le remariage de son père.'),
  livre('l11', 'Les Misérables', 'Victor Hugo', 'Romans', 1862, 4, 'gare', 'Ancien bagnard, Jean Valjean tente de se racheter, poursuivi par l’inspecteur Javert.'),
  livre('l12', 'L’Écume des jours', 'Boris Vian', 'Romans', 1947, 3, 'lac', 'Colin épouse Chloé, qui tombe malade : un nénuphar pousse dans son poumon.'),
  livre('l13', 'Les Trois Mousquetaires', 'Alexandre Dumas', 'Aventure', 1844, 4, 'halle', 'D’Artagnan monte à Paris et se lie avec Athos, Porthos et Aramis contre les plans de Richelieu.'),
  livre('l14', 'Le Chien jaune', 'Georges Simenon', 'Policier', 1931, 2, 'moulin', 'À Concarneau, des notables sont attaqués et un chien inconnu rôde. Maigret enquête.'),
  livre('l15', 'Arsène Lupin, gentleman-cambrioleur', 'Maurice Leblanc', 'Policier', 1907, 3, 'tilleuls', 'Les premiers coups d’un voleur élégant, qui continue d’opérer même depuis sa cellule.'),
  livre('l16', 'Le Mystère de la chambre jaune', 'Gaston Leroux', 'Policier', 1908, 1, 'verger', 'Une femme est agressée dans une pièce fermée de l’intérieur. Le reporter Rouletabille cherche comment.'),
  livre('l17', 'La Planète des singes', 'Pierre Boulle', 'Science-fiction', 1963, 3, 'coteaux', 'Des voyageurs se posent sur un monde où les singes dominent et où les humains sont du gibier.'),
  livre('l18', 'Ravage', 'René Barjavel', 'Science-fiction', 1943, 2, 'pont-neuf', 'En 2052, l’électricité disparaît. Un petit groupe fuit Paris en flammes.'),
  livre('l19', 'Astérix le Gaulois', 'René Goscinny et Albert Uderzo', 'Bande dessinée', 1961, 5, 'lac', 'Les Romains veulent percer le secret de la potion magique et enlèvent le druide Panoramix.'),
  livre('l20', 'L’Arabe du futur', 'Riad Sattouf', 'Bande dessinée', 2014, 4, 'centre', 'L’enfance de l’auteur entre la Libye, la Syrie et la France.'),
  livre('l21', 'Le Petit Nicolas', 'René Goscinny et Sempé', 'Jeunesse', 1960, 5, 'gare', 'L’école, les copains et les bêtises, racontés par un petit garçon.'),
  livre('l22', 'Les Contes du chat perché', 'Marcel Aymé', 'Jeunesse', 1939, 3, 'halle', 'Delphine et Marinette vivent dans une ferme où les animaux parlent.'),
  livre('l23', 'La Promesse de l’aube', 'Romain Gary', 'Récits de vie', 1960, 2, 'coteaux', 'Un fils raconte l’amour immense de sa mère et tout ce qu’elle attendait de lui.'),
  livre('l24', 'Une vie', 'Simone Veil', 'Récits de vie', 2007, 3, 'moulin', 'De la déportation au ministère de la Santé, l’autobiographie d’une figure politique.'),
];

/** L'usagère connectée : pas encore d'authentification. */
export const lea = { id: 'lea', prenom: 'Léa', mediatheque: mediatheques[0] };

// Léa : quatre actives et une annulée, il lui reste une place.
// Sam : d'autres réservations du réseau, qui occupent des exemplaires.
export const reservationsInitiales = (): Reservation[] => [
  reservationExemple(lea.id, 'l1', 'tilleuls'),
  reservationExemple(lea.id, 'l2', 'tilleuls'),
  reservationExemple(lea.id, 'l3', 'tilleuls'),
  reservationExemple(lea.id, 'l4', 'tilleuls'),
  reservationExemple(lea.id, 'l5', 'tilleuls', 1, 'annulee'),
  reservationExemple('sam', 'l7', 'gare'),
  reservationExemple('sam', 'l11', 'gare', 2),
];

// Notes inventées, données par des usagers fictifs. Le dernier livre n'en a aucune.
export const notesInitiales = (): Note[] =>
  livres.slice(0, -1).flatMap((l, i) =>
    Array.from({ length: 3 + ((i * 7) % 12) }, (_, n) => ({
      usagerId: `lecteur-${n}`,
      documentId: l.id,
      etoiles: Math.max(2, 5 - ((i + n * (1 + (i % 3))) % 4)),
    })),
  );
