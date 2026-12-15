import { useState, type CSSProperties } from 'react';
import { pluriel } from '../lib/texte';
import './Etoiles.css';

type Props = {
  maximum: number;
  /** Nombre d'étoiles remplies, avec décimales : 4,2 remplit 20 % de la cinquième */
  valeur: number;
  /** Note déjà donnée par la personne */
  choix: number | null;
  onChoisir: (etoiles: number) => void;
};

/** Affiche une note et permet de donner la sienne. */
export function Etoiles({ maximum, valeur, choix, onChoisir }: Props) {
  const [survol, setSurvol] = useState<number | null>(null);
  const remplies = survol ?? valeur;

  return (
    <div className="etoiles" role="group" aria-label="Donner une note" onPointerLeave={() => setSurvol(null)}>
      {Array.from({ length: maximum }, (_, i) => i + 1).map((n) => (
        <button
          key={n}
          type="button"
          className="nu"
          aria-label={`${pluriel(n, 'étoile')} sur ${maximum}`}
          aria-pressed={choix === n}
          onPointerEnter={(e) => e.pointerType === 'mouse' && setSurvol(n)}
          onClick={() => {
            setSurvol(null);
            onChoisir(n);
          }}
        >
          <span style={{ '--plein': `${Math.max(0, Math.min(1, remplies - n + 1)) * 100}%` } as CSSProperties} />
        </button>
      ))}
    </div>
  );
}
