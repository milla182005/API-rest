import { CATEGORIES, type Livre } from '../../shared/types';

/** Couverture dessinée, en attendant de vraies images. La couleur suit la catégorie. */
export function Couverture({ livre }: { livre: Livre }) {
  return (
    <div className={`couverture c${CATEGORIES.indexOf(livre.categorie)}`} aria-hidden="true">
      <span>{livre.titre}</span>
    </div>
  );
}
