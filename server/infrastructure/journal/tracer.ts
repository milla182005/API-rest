import type { Details, Journal } from '../../application/ports';

type CasUsage<D, R> = { executer(demande: D): Promise<R> };
type Resultat = { ok: boolean } | { accepte: boolean };

/**
 * Entoure un cas d'usage pour noter ce qu'il a décidé, sans qu'il connaisse le journal.
 * `decrire` choisit ce qui est écrit : ne jamais y mettre un code de retrait, il suffit pour emporter les livres.
 */
export function tracer<D, R extends Resultat>(
  journal: Journal,
  action: string,
  casUsage: CasUsage<D, R>,
  decrire: (demande: D, resultat: R) => Details,
): CasUsage<D, R> {
  return {
    async executer(demande) {
      const resultat = await casUsage.executer(demande);
      const reussi = 'ok' in resultat ? resultat.ok : resultat.accepte;
      const { ok: _ok, accepte: _accepte, ...refus } = resultat as Details; // raison du refus, et reste éventuel
      journal.info(`${action} : ${reussi ? 'ok' : 'refus'}`, { ...decrire(demande, resultat), ...(reussi ? {} : refus) });
      return resultat;
    },
  };
}
