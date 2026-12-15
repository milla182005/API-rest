import { useEffect, useId, useRef, type ReactNode } from 'react';
import { useAction } from '../lib/api';
import { Erreur } from './Erreur';
import './Dialogue.css';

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
  const { lancer, enCours, erreur } = useAction();

  useEffect(() => {
    const dialogue = ref.current!;
    if (!dialogue.open) dialogue.showModal();
  }, []);

  return (
    <dialog ref={ref} className="dialogue verre" onClose={onFermer} aria-labelledby={titreId}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (onValider) lancer(onValider);
        }}
      >
        <h2 id={titreId}>{titre}</h2>
        {children}
        {erreur && <Erreur message={erreur} />}
        <div className="actions">
          <button type="button" className="discret" onClick={() => ref.current!.close()}>
            Fermer
          </button>
          {onValider && (
            <button type="submit" className={danger ? 'danger' : undefined} disabled={enCours}>
              {libelleValider}
            </button>
          )}
        </div>
      </form>
    </dialog>
  );
}
