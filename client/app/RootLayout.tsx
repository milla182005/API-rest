import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, ScrollRestoration, useLocation, useMatch } from 'react-router';
import type { Mediatheque, MonCompte } from '../../shared/types';
import { useApi } from '../lib/api';
import type { Portail } from '../lib/portail';
import { Erreur } from '../ui/Erreur';
import { MenuCompte } from './MenuCompte';
import './RootLayout.css';

export function RootLayout() {
  const compte = useApi<MonCompte>('/api/moi');
  const mediatheques = useApi<Mediatheque[]>('/api/mediatheques');
  const [message, setMessage] = useState({ texte: '', numero: 0 });

  useEffect(() => {
    if (!message.texte) return;
    const minuteur = setTimeout(() => setMessage((m) => ({ ...m, texte: '' })), 6000);
    return () => clearTimeout(minuteur);
  }, [message]);

  // Le lien suivi a pu disparaître (menu du compte) : la lecture au clavier reprend au début de la nouvelle page
  const { pathname } = useLocation();
  const contenu = useRef<HTMLElement>(null);
  const precedent = useRef(pathname);
  useEffect(() => {
    if (precedent.current === pathname) return;
    precedent.current = pathname;
    if (document.activeElement === document.body) contenu.current!.focus({ preventScroll: true });
  }, [pathname]);

  const auGuichet = useMatch('/guichet/:code?');
  const erreur = compte.error ?? mediatheques.error;

  function terminer(texte: string) {
    setMessage((m) => ({ texte, numero: m.numero + 1 })); // numéroté : le même texte deux fois est bien annoncé deux fois
    compte.reload();
  }

  return (
    <>
      <header className="entete">
        <div className="largeur">
          <nav aria-label="Navigation principale">
            <NavLink to="/" end className={({ isActive }) => (isActive ? 'verre' : undefined)}>
              Catalogue
            </NavLink>
          </nav>
          <Link to="/" className="marque">
            <span>Portail des</span> <span>médiathèques</span>
          </Link>
          {compte.data && <MenuCompte compte={compte.data} />}
        </div>
      </header>

      <main className="largeur" ref={contenu} tabIndex={-1}>
        {erreur && (
          <Erreur
            message={erreur}
            onReessayer={() => {
              compte.reload();
              mediatheques.reload();
            }}
          />
        )}
        {compte.data && mediatheques.data && (
          <Outlet context={{ compte: compte.data, mediatheques: mediatheques.data, terminer, recharger: compte.reload } satisfies Portail} />
        )}
      </main>

      {!auGuichet && (
        <footer className="largeur">
          <Link to="/guichet">Espace bibliothécaire</Link>
        </footer>
      )}

      <div className="confirmation" role="status">
        {message.texte && (
          <p key={message.numero} className="verre">
            {message.texte}
          </p>
        )}
      </div>
      <ScrollRestoration />
    </>
  );
}
