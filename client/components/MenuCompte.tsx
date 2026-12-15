import { useEffect, useRef, useState } from 'react';
import { NavLink } from 'react-router';
import type { MonCompte } from '../../shared/types';

export function MenuCompte({ compte }: { compte: MonCompte }) {
  const [ouvert, setOuvert] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const bouton = useRef<HTMLButtonElement>(null);
  const fermer = () => setOuvert(false);

  // Se ferme au clic ailleurs ou avec Échap
  useEffect(() => {
    if (!ouvert) return;
    const auClic = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOuvert(false);
    const auClavier = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOuvert(false);
      bouton.current?.focus();
    };
    document.addEventListener('pointerdown', auClic);
    document.addEventListener('keydown', auClavier);
    return () => {
      document.removeEventListener('pointerdown', auClic);
      document.removeEventListener('keydown', auClavier);
    };
  }, [ouvert]);

  return (
    <div className="menu-compte" ref={ref}>
      <button
        ref={bouton}
        type="button"
        aria-expanded={ouvert}
        aria-label={`Compte de ${compte.prenom}`}
        onClick={() => setOuvert(!ouvert)}
      >
        <span className="initiale" aria-hidden="true">
          {compte.prenom[0]}
        </span>
        {compte.prenom}
        <svg width="12" height="8" viewBox="0 0 12 8" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="m1 1 5 5 5-5" />
        </svg>
      </button>
      {ouvert && (
        <ul>
          <li>
            <NavLink to="/compte" onClick={fermer}>
              Mon compte
            </NavLink>
          </li>
          <li>
            <NavLink to="/reservations" onClick={fermer}>
              Mes réservations{' '}
              <span>
                {compte.reservations.length} sur {compte.plafond}
              </span>
            </NavLink>
          </li>
        </ul>
      )}
    </div>
  );
}
