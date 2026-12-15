import { useEffect } from 'react';
import { useOutletContext } from 'react-router';
import type { Mediatheque, MonCompte } from '../../shared/types';

/** Ce que RootLayout partage avec toutes les pages. */
export type Portail = {
  compte: MonCompte;
  mediatheques: Mediatheque[];
  /** À appeler après une action réussie : affiche le message et recharge le compte. */
  terminer: (message: string) => void;
  recharger: () => void;
};

export const usePortail = () => useOutletContext<Portail>();

export function useTitre(titre: string) {
  useEffect(() => {
    document.title = `${titre} | Portail des médiathèques`;
  }, [titre]);
}
