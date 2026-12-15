import { AsyncLocalStorage } from 'node:async_hooks';
import type { Details, Journal } from '../../application/ports';

const NIVEAUX = ['debug', 'info', 'warn', 'error', 'silent'] as const;
export type Niveau = (typeof NIVEAUX)[number];
type NiveauEcrit = Exclude<Niveau, 'silent'>;

type Options = {
  niveau?: Niveau;
  /** `texte` se lit dans un terminal, `json` (un objet par ligne) se filtre avec un outil */
  format?: 'texte' | 'json';
  ecrire?: (ligne: string) => void;
};

/** Identifiant de la requête en cours : toutes les lignes écrites pendant son traitement le portent. */
export const requeteEnCours = new AsyncLocalStorage<string>();

export function creerJournal({ niveau = 'info', format = 'texte', ecrire = console.log }: Options = {}): Journal {
  const seuil = NIVEAUX.indexOf(niveau);
  const formater = format === 'json' ? enJson : enTexte;

  const noter = (n: NiveauEcrit) => (evenement: string, details: Details = {}) => {
    if (NIVEAUX.indexOf(n) < seuil) return;
    const requete = requeteEnCours.getStore();
    ecrire(formater(new Date(), n, evenement, requete ? { requete, ...details } : details));
  };

  return { debug: noter('debug'), info: noter('info'), warn: noter('warn'), error: noter('error') };
}

/** LOG_LEVEL et LOG_FORMAT. En production, JSON par défaut. */
export function journalDepuisEnvironnement(env: NodeJS.ProcessEnv): Journal {
  const voulu = env.LOG_LEVEL?.toLowerCase() ?? 'info';
  const connu = NIVEAUX.find((n) => n === voulu);
  const json = env.LOG_FORMAT ? env.LOG_FORMAT === 'json' : env.NODE_ENV === 'production';
  const journal = creerJournal({ niveau: connu ?? 'info', format: json ? 'json' : 'texte' });
  if (!connu) journal.warn('LOG_LEVEL inconnu, « info » utilisé', { recu: voulu, possibles: NIVEAUX.join(', ') });
  return journal;
}

const decrire = (valeur: unknown) =>
  valeur instanceof Error ? { message: valeur.message, pile: valeur.stack, cause: valeur.cause && String(valeur.cause) } : valeur;

function enJson(date: Date, niveau: NiveauEcrit, evenement: string, details: Details) {
  const champs = Object.fromEntries(Object.entries(details).map(([cle, valeur]) => [cle, decrire(valeur)]));
  return JSON.stringify({ ...champs, date: date.toISOString(), niveau, evenement });
}

function enTexte(date: Date, niveau: NiveauEcrit, evenement: string, details: Details) {
  const champs = Object.entries(details)
    .filter(([, valeur]) => valeur !== undefined && !(valeur instanceof Error))
    .map(([cle, valeur]) => `${cle}=${enValeur(valeur)}`);
  const piles = Object.values(details).filter((v) => v instanceof Error).map((e) => `\n${e.stack}`);
  return [date.toLocaleTimeString('fr-FR'), niveau.toUpperCase().padEnd(5), evenement, ...champs].join(' ') + piles.join('');
}

/** Guillemets et échappement dès que ce n'est pas un mot simple : une valeur reçue ne peut pas imiter une autre ligne. */
function enValeur(valeur: unknown) {
  const texte = typeof valeur === 'string' ? valeur : (JSON.stringify(valeur) ?? String(valeur));
  return /^[\w.:/*-]+$/.test(texte) ? texte : JSON.stringify(texte);
}
