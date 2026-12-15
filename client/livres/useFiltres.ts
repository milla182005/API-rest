import { useSearchParams } from 'react-router';
import { TRIS, TRI_PAR_DEFAUT } from './tris';

export type Filtres = { q: string; categorie: string; mediatheque: string; tri: string };

/** Les filtres vivent dans l'URL : le bouton retour et le partage de lien fonctionnent. */
export function useFiltres() {
  const [params, setParams] = useSearchParams();
  const lire = (cle: keyof Filtres) => params.get(cle) ?? '';
  const filtres: Filtres = {
    q: lire('q'),
    categorie: lire('categorie'),
    mediatheque: lire('mediatheque'),
    tri: Object.hasOwn(TRIS, lire('tri')) ? lire('tri') : TRI_PAR_DEFAUT,
  };

  function changer(cle: keyof Filtres, valeur: string) {
    const apres = new URLSearchParams(params);
    if (valeur) apres.set(cle, valeur);
    else apres.delete(cle);
    // Chaque lettre tapée ne doit pas ajouter une étape au bouton retour
    setParams(apres, { replace: cle === 'q', preventScrollReset: true });
  }

  return { filtres, changer, effacer: () => setParams({}) };
}
