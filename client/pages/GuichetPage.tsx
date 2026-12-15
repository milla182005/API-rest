import { useState, type FormEvent } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router';
import { useTitre } from '../lib/portail';
import { FicheRetrait } from '../reservations/FicheRetrait';
import { lireCode } from '../reservations/code-retrait';
import { Erreur } from '../ui/Erreur';
import './GuichetPage.css';

export function GuichetPage() {
  useTitre('Retrait des livres');
  const { code } = useParams();
  const { key } = useLocation(); // change à chaque recherche, même avec le même code
  const naviguer = useNavigate();
  const [saisie, setSaisie] = useState('');
  const [illisible, setIllisible] = useState(false);

  function chercher(e: FormEvent) {
    e.preventDefault();
    const lu = lireCode(saisie);
    setIllisible(!lu);
    if (!lu) return;
    setSaisie('');
    naviguer(`/guichet/${lu}`, { replace: lu === code });
  }

  return (
    <div className="colonne">
      <div>
        <h1>Retrait des livres</h1>
        <p className="doux">Espace bibliothécaire. Scannez le QR code de l’usager ou tapez le code écrit dessous.</p>
      </div>
      <form className="saisie-code" onSubmit={chercher}>
        <div>
          <label htmlFor="code">Code de retrait</label>
          <input
            id="code"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            autoFocus={!code}
            value={saisie}
            onChange={(e) => setSaisie(e.target.value)}
          />
        </div>
        <button type="submit">Chercher</button>
      </form>
      {illisible && <Erreur message="Aucun code lisible. Il a huit caractères, par exemple ABCD-2345." />}
      {code && !illisible && <FicheRetrait key={key} code={lireCode(code)} />}
    </div>
  );
}
