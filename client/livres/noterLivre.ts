import { api } from '../lib/api';

let precedente: Promise<unknown> = Promise.resolve();

/** Envoie les notes l'une après l'autre : si on change vite d'avis, c'est bien la dernière qui est gardée. */
export function noterLivre(livreId: string, etoiles: number) {
  const envoi = precedente.then(() => api(`/api/livres/${livreId}/note`, { method: 'PUT', body: JSON.stringify({ etoiles }) }));
  precedente = envoi.catch(() => {});
  return envoi;
}
