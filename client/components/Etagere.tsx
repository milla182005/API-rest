import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import type { Livre } from '../../shared/types';
import { Couverture, Tranche } from './Couverture';

type Props = { livres: Livre[]; position: number; onChoisir: (position: number) => void };

/** Livre à une position quelconque : la liste se répète sans fin dans les deux sens. */
export const livreA = <T,>(livres: T[], position: number): T | undefined =>
  livres[((position % livres.length) + livres.length) % livres.length];

const PAS_MINIMUM = 50; // largeur minimale d'un emplacement, en pixels (voir livres.css)
const SEUIL_GLISSE = 6; // en dessous, c'est un clic
const ELAN = 160; // durée, en ms, pendant laquelle un geste vif se prolonge
const emplacementsParCote = () => Math.ceil(window.innerWidth / 2 / PAS_MINIMUM);

/** Les livres rangés par la tranche ; celui qui est choisi pivote et montre sa couverture. */
export function Etagere({ livres, position, onChoisir }: Props) {
  const boutons = useRef(new Map<number, HTMLButtonElement>());
  const geste = useRef<{ x: number; position: number; pas: number; dernierX: number; instant: number; vitesse: number } | null>(null);
  const aGlisse = useRef(false);
  /** Position intermédiaire (non entière) pendant que l'on tire l'étagère */
  const [glisse, setGlisse] = useState<number | null>(null);
  const [parCote, setParCote] = useState(emplacementsParCote);

  useEffect(() => {
    const mesurer = () => setParCote(emplacementsParCote());
    window.addEventListener('resize', mesurer);
    return () => window.removeEventListener('resize', mesurer);
  }, []);

  // Deux fois la moitié visible de chaque côté : même un saut jusqu'au bord reste rempli pendant l'animation.
  const portee = livres.length > 1 ? parCote * 2 : 0;
  const positions = Array.from({ length: portee * 2 + 1 }, (_, i) => position - portee + i);

  // Souris, doigt ou stylet : l'étagère suit le pointeur, puis se cale sur un livre.
  function saisir(e: PointerEvent<HTMLDivElement>) {
    aGlisse.current = false;
    if (livres.length < 2 || e.button !== 0 || !e.isPrimary) return;
    const premier = boutons.current.get(positions[0])!;
    const dernier = boutons.current.get(positions[positions.length - 1])!;
    geste.current = {
      x: e.clientX,
      position,
      pas: (dernier.offsetLeft - premier.offsetLeft) / (positions.length - 1),
      dernierX: e.clientX,
      instant: e.timeStamp,
      vitesse: 0,
    };
  }

  function tirer(e: PointerEvent<HTMLDivElement>) {
    const g = geste.current;
    if (!g) return;
    if (!aGlisse.current) {
      if (Math.abs(e.clientX - g.x) < SEUIL_GLISSE) return;
      aGlisse.current = true;
      g.x = e.clientX; // pas de saut au franchissement du seuil
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    const duree = e.timeStamp - g.instant;
    if (duree > 0) g.vitesse = (e.clientX - g.dernierX) / duree;
    g.dernierX = e.clientX;
    g.instant = e.timeStamp;

    const visee = g.position - (e.clientX - g.x) / g.pas;
    setGlisse(visee);
    if (Math.round(visee) !== position) onChoisir(Math.round(visee));
  }

  function lacher(e: PointerEvent<HTMLDivElement>) {
    const g = geste.current;
    geste.current = null;
    if (!g || glisse === null) return;
    const arrete = e.type === 'pointercancel' || e.timeStamp - g.instant > 80;
    const elan = arrete ? 0 : (g.vitesse * ELAN) / g.pas;
    setGlisse(null);
    onChoisir(Math.round(glisse - Math.max(-parCote, Math.min(parCote, elan))));
  }

  function auClavier(e: KeyboardEvent) {
    const pas = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!pas || livres.length < 2) return;
    e.preventDefault();
    onChoisir(position + pas);
    boutons.current.get(position + pas)?.focus({ preventScroll: true });
  }

  return (
    <div
      className={glisse === null ? 'etagere' : 'etagere en-glisse'}
      role="group"
      aria-label="Livres trouvés, flèches gauche et droite pour parcourir"
      onKeyDown={auClavier}
      onPointerDown={saisir}
      onPointerMove={tirer}
      onPointerUp={lacher}
      onPointerCancel={lacher}
      onClickCapture={(e) => {
        // Relâcher après avoir tiré ne doit pas choisir le livre sous le curseur
        if (aGlisse.current && e.detail > 0) e.stopPropagation();
      }}
    >
      <div className="rail" style={{ '--position': glisse ?? position } as CSSProperties}>
        {positions.map((p) => {
          const livre = livreA(livres, p)!;
          const choisi = p === position;
          return (
            <button
              key={p}
              ref={(el) => {
                if (el) boutons.current.set(p, el);
                else boutons.current.delete(p);
              }}
              type="button"
              className="emplacement"
              aria-label={`${livre.titre}, ${livre.auteur}`}
              aria-current={choisi || undefined}
              // Les répétitions ne sont pas annoncées aux lecteurs d'écran
              aria-hidden={Math.abs(p - position) * 2 > livres.length || undefined}
              tabIndex={choisi ? 0 : -1}
              style={{ '--rang': p } as CSSProperties}
              onClick={() => onChoisir(p)}
            >
              <span className="volume">
                <Couverture livre={livre} />
                <Tranche livre={livre} />
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
