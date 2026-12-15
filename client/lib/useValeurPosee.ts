import { useEffect, useState } from 'react';

/** Suit une valeur avec un temps de retard : une seule recherche quand on tape vite. */
export function useValeurPosee<T>(valeur: T, delai = 200) {
  const [posee, setPosee] = useState(valeur);
  useEffect(() => {
    const minuteur = setTimeout(() => setPosee(valeur), delai);
    return () => clearTimeout(minuteur);
  }, [valeur, delai]);
  return posee;
}
