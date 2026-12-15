import { useEffect, useRef, useState } from 'react';
import { NavLink } from 'react-router';
import type { MonCompte } from '../../shared/types';
import { Chevron } from '../ui/Icones';
import './MenuCompte.css';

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
        <Chevron />
      </button>
      {ouvert && (
        <ul className="verre">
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
