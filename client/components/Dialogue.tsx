import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import type { Mediatheque } from '../../shared/types';

type Props = {
  titre: string;
  onFermer: () => void;
  /** Sans action à valider, la fenêtre n'a qu'un bouton Fermer. */
  onValider?: () => Promise<void>;
  libelleValider?: string;
  danger?: boolean;
  children: ReactNode;
};

/** Fenêtre avec formulaire : gère l'envoi en cours et l'affichage des refus du serveur. */
export function Dialogue({ titre, onFermer, onValider, libelleValider, danger, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titreId = useId();
  const [erreur, setErreur] = useState<string | null>(null);
  const [envoi, setEnvoi] = useState(false);

  useEffect(() => {
    const dialogue = ref.current!;
    if (!dialogue.open) dialogue.showModal();
  }, []);

  async function valider() {
    setEnvoi(true);
    setErreur(null);
    try {
      await onValider?.();
    } catch (err) {
      setErreur((err as Error).message);
      setEnvoi(false);
    }
  }

  return (
    <dialog ref={ref} onClose={onFermer} aria-labelledby={titreId}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          valider();
        }}
      >
        <h2 id={titreId}>{titre}</h2>
        {children}
        {erreur && (
          <p className="refus" role="alert">
            {erreur}
          </p>
        )}
        <div className="actions">
          <button type="button" className="discret" onClick={() => ref.current!.close()}>
            Fermer
          </button>
          {onValider && (
            <button type="submit" className={danger ? 'danger' : undefined} disabled={envoi}>
              {libelleValider}
            </button>
          )}
        </div>
      </form>
    </dialog>
  );
}

type ChoixRetraitProps = {
  mediatheques: Mediatheque[];
  procheId: string;
  valeur: string;
  onChange: (id: string) => void;
};

export function ChoixRetrait({ mediatheques, procheId, valeur, onChange }: ChoixRetraitProps) {
  return (
    <>
      <label htmlFor="retrait">Où voulez-vous le retirer ?</label>
      <select id="retrait" value={valeur} onChange={(e) => onChange(e.target.value)}>
        {mediatheques.map((m) => (
          <option key={m.id} value={m.id}>
            {m.nom}
            {m.id === procheId ? ' (près de chez vous)' : ''}
          </option>
        ))}
      </select>
    </>
  );
}
