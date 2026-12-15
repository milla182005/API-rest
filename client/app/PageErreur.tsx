import { useEffect } from 'react';
import { useRouteError } from 'react-router';
import { signaler } from '../lib/signaler';

/** Dernier recours si une page plante. Un lien classique recharge toute l'application. */
export function PageErreur() {
  const erreur = useRouteError();
  useEffect(() => signaler(erreur), [erreur]);

  return (
    <main className="largeur">
      <div className="colonne">
        <h1>Un problème est survenu</h1>
        <p>La page n’a pas pu s’afficher.</p>
        <a href="/">Revenir au catalogue</a>
      </div>
    </main>
  );
}
