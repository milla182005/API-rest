import { useId } from 'react';
import { Moins, Plus } from './Icones';
import './Compteur.css';

type Props = {
  libelle: string;
  /** Précision sous le libellé, par exemple ce qu'il reste */
  aide?: string;
  valeur: number;
  minimum?: number;
  maximum: number;
  onChange: (valeur: number) => void;
};

/** Sélecteur − / + borné. */
export function Compteur({ libelle, aide, valeur, minimum = 1, maximum, onChange }: Props) {
  const id = useId();
  return (
    <div className="champ-compteur" role="group" aria-labelledby={id}>
      <div>
        <p id={id} className="libelle">
          {libelle}
        </p>
        {aide && <p className="doux">{aide}</p>}
      </div>
      <div className="compteur">
        <button type="button" aria-label="Un de moins" disabled={valeur <= minimum} onClick={() => onChange(valeur - 1)}>
          <Moins />
        </button>
        <output aria-live="polite">{valeur}</output>
        <button type="button" aria-label="Un de plus" disabled={valeur >= maximum} onClick={() => onChange(valeur + 1)}>
          <Plus />
        </button>
      </div>
    </div>
  );
}
