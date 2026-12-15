import { useEffect, useState } from 'react';
import { useLocation, useNavigationType, useSearchParams } from 'react-router';
import { TRIS, TRI_PAR_DEFAUT } from './tris';

export type Filtres = { q: string; categorie: string; mediatheque: string; tri: string };

/** Les filtres vivent dans l'URL : le bouton retour et le partage de lien fonctionnent. */
export function useFiltres() {
  const [params, setParams] = useSearchParams();
  const lire = (cle: keyof Filtres) => params.get(cle) ?? '';

  // L'adresse se met à jour un peu après la frappe : le champ lit donc sa propre copie, sinon le curseur saute à la fin.
  // Taper remplace l'adresse ; toute autre navigation (retour, filtres effacés) redonne la main à l'adresse.
  const [q, setQ] = useState(lire('q'));
  const { key } = useLocation();
  const navigation = useNavigationType();
  useEffect(() => {
    if (navigation !== 'REPLACE') setQ(lire('q'));
  }, [key]);

  const filtres: Filtres = {
    q,
    categorie: lire('categorie'),
    mediatheque: lire('mediatheque'),
    tri: Object.hasOwn(TRIS, lire('tri')) ? lire('tri') : TRI_PAR_DEFAUT,
  };

  function changer(cle: keyof Filtres, valeur: string) {
    if (cle === 'q') setQ(valeur);
    const apres = new URLSearchParams(params);
    if (valeur) apres.set(cle, valeur);
    else apres.delete(cle);
    // Chaque lettre tapée ne doit pas ajouter une étape au bouton retour
    setParams(apres, { replace: cle === 'q', preventScrollReset: true });
  }

  return { filtres, changer, effacer: () => setParams({}) };
}
