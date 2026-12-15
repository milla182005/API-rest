type Props = { valeur: number; maximum: number; onChange: (quantite: number) => void };

/** Sélecteur − / + borné par le nombre d'exemplaires disponibles. */
export function ChoixQuantite({ valeur, maximum, onChange }: Props) {
  return (
    <div className="quantite" role="group" aria-labelledby="quantite-titre">
      <div>
        <p id="quantite-titre">Exemplaires</p>
        <p className="doux">
          {maximum} disponible{maximum > 1 ? 's' : ''}
        </p>
      </div>
      <div className="compteur">
        <button type="button" aria-label="Un de moins" disabled={valeur <= 1} onClick={() => onChange(valeur - 1)}>
          <svg width="16" height="16" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M2 8h12" />
          </svg>
        </button>
        <output aria-live="polite">{valeur}</output>
        <button type="button" aria-label="Un de plus" disabled={valeur >= maximum} onClick={() => onChange(valeur + 1)}>
          <svg width="16" height="16" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M2 8h12M8 2v12" />
          </svg>
        </button>
      </div>
    </div>
  );
}
