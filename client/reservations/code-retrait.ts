/** Adresse encodée dans le QR code : la scanner ouvre la fiche de retrait au guichet. */
export const lienRetrait = (code: string) => `${window.location.origin}/guichet/${code}`;

/** ABCD-EFGH, plus facile à lire à voix haute. */
export const afficherCode = (code: string) => `${code.slice(0, 4)}-${code.slice(4)}`;

/** Accepte un code tapé (avec ou sans tiret) ou l'adresse entière envoyée par une douchette. */
export const lireCode = (saisie: string) =>
  (saisie.trim().replace(/[?#].*$/, '').replace(/\/+$/, '').split('/').pop() ?? '').replace(/[^a-z0-9]/gi, '').toUpperCase();
