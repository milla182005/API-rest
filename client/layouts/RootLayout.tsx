import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, ScrollRestoration } from 'react-router';
import type { Mediatheque, MonCompte } from '../../shared/types';
import { Erreur } from '../components/Erreur';
import { MenuCompte } from '../components/MenuCompte';
import { useApi } from '../lib/api';
import type { Portail } from '../lib/portail';

export function RootLayout() {
  const compte = useApi<MonCompte>('/api/moi');
  const mediatheques = useApi<Mediatheque[]>('/api/mediatheques');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!message) return;
    const minuteur = setTimeout(() => setMessage(''), 6000);
    return () => clearTimeout(minuteur);
  }, [message]);

  const erreur = compte.error ?? mediatheques.error;

  function terminer(texte: string) {
    setMessage(texte);
    compte.reload();
  }

  return (
    <>
      <header className="entete">
        <div className="largeur">
          <nav aria-label="Navigation principale">
            <NavLink to="/" end>
              Catalogue
            </NavLink>
          </nav>
          <Link to="/" className="marque">
            <span>Portail des</span> <span>médiathèques</span>
          </Link>
          {compte.data && <MenuCompte compte={compte.data} />}
        </div>
      </header>

      <main className="largeur">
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

      <footer className="largeur">
        <Link to="/guichet">Espace guichet</Link>
      </footer>

      <div className="confirmation" role="status">
        {message && <p>{message}</p>}
      </div>
      <ScrollRestoration />
    </>
  );
}
