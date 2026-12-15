import {
  memo,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from 'react';
import type { Livre } from '../../shared/types';
import { FlecheDroite, FlecheGauche } from '../ui/Icones';
import { Couverture, Tranche } from './Couverture';
import './Etagere.css';

type Props = { livres: Livre[]; position: number; onChoisir: (position: number) => void };
type Geste = { x: number; position: number; pas: number; dernierX: number; instant: number; vitesse: number; glisse: boolean };

/** Livre à une position quelconque : la liste se répète sans fin dans les deux sens. */
export const livreA = <T,>(livres: T[], position: number): T | undefined =>
  livres[((position % livres.length) + livres.length) % livres.length];

/** Vrai si le même livre est aussi affiché plus près du milieu ; à égale distance, seul celui de droite compte. */
export const estRepete = (ecart: number, nombre: number) => ecart * 2 > nombre || ecart * 2 <= -nombre;

const PAS_MINIMUM = 50; // largeur minimale d'un emplacement, en pixels (voir Etagere.css)
const SEUIL_GLISSE = 6; // en dessous, c'est un clic
const ELAN = 160; // durée, en ms, pendant laquelle un geste vif se prolonge
const DUREE = 550; // ms pour se caler sur un livre
const emplacementsParCote = () => Math.ceil(window.innerWidth / 2 / PAS_MINIMUM);
const borner = (valeur: number, limite: number) => Math.max(-limite, Math.min(limite, valeur));

/**
 * Les livres rangés par la tranche ; celui qui est choisi pivote et montre sa couverture.
 *
 * React place les livres, mais l'animation écrit directement dans le DOM : à chaque image, seuls le rail
 * et les deux ou trois livres en train de s'ouvrir changent, pas toute l'étagère.
 */
export function Etagere({ livres, position, onChoisir }: Props) {
  const rail = useRef<HTMLDivElement>(null);
  const geste = useRef<Geste | null>(null);
  const vientDeGlisser = useRef(false);
  const vue = useRef(position); // position affichée, non entière pendant un mouvement
  const image = useRef(0);
  const [parCote, setParCote] = useState(emplacementsParCote);

  useEffect(() => {
    const mesurer = () => setParCote(emplacementsParCote());
    window.addEventListener('resize', mesurer);
    return () => window.removeEventListener('resize', mesurer);
  }, []);

  function peindre(v: number) {
    vue.current = v;
    rail.current!.style.transform = `translateX(calc(var(--pas) * ${-v}))`;
    for (const el of rail.current!.children) placer(el as HTMLElement, borner(Number((el as HTMLElement).dataset.rang) - v, 1));
  }

  function animer(cible: number) {
    cancelAnimationFrame(image.current);
    const depart = vue.current;
    if (depart === cible || matchMedia('(prefers-reduced-motion: reduce)').matches) return peindre(cible);
    const debut = performance.now();
    const suivante = (maintenant: number) => {
      const t = Math.min(1, Math.max(0, maintenant - debut) / DUREE);
      peindre(t === 1 ? cible : depart + (cible - depart) * (1 - (1 - t) ** 4));
      if (t < 1) image.current = requestAnimationFrame(suivante);
    };
    image.current = requestAnimationFrame(suivante);
  }

  // Les livres qui viennent d'être ajoutés au bord doivent être placés avant d'être vus
  useLayoutEffect(() => peindre(vue.current));

  useEffect(() => {
    if (!geste.current?.glisse) animer(position);
    return () => cancelAnimationFrame(image.current);
  }, [position]);

  // Deux fois la moitié visible de chaque côté : même un saut jusqu'au bord reste rempli pendant l'animation.
  const portee = livres.length > 1 ? parCote * 2 : 0;
  const positions = Array.from({ length: portee * 2 + 1 }, (_, i) => position - portee + i);

  // Souris, doigt ou stylet : l'étagère suit le pointeur, puis se cale sur un livre.
  function saisir(e: PointerEvent) {
    vientDeGlisser.current = false;
    if (livres.length < 2 || e.button !== 0 || !e.isPrimary) return;
    const premier = rail.current!.firstElementChild as HTMLElement;
    const dernier = rail.current!.lastElementChild as HTMLElement;
    geste.current = {
      x: e.clientX,
      position,
      pas: (dernier.offsetLeft - premier.offsetLeft) / (positions.length - 1),
      dernierX: e.clientX,
      instant: e.timeStamp,
      vitesse: 0,
      glisse: false,
    };
  }

  function tirer(e: PointerEvent) {
    const g = geste.current;
    if (!g) return;
    if (e.buttons === 0) return lacher(e); // relâché hors de l'étagère, sans que le navigateur le signale
    if (!g.glisse) {
      if (Math.abs(e.clientX - g.x) < SEUIL_GLISSE) return;
      cancelAnimationFrame(image.current);
      g.glisse = vientDeGlisser.current = true;
      g.x = e.clientX; // repartir d'ici et de ce qui est affiché évite un saut
      g.position = vue.current;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    const duree = e.timeStamp - g.instant;
    if (duree > 0) g.vitesse = (e.clientX - g.dernierX) / duree;
    g.dernierX = e.clientX;
    g.instant = e.timeStamp;

    peindre(g.position - (e.clientX - g.x) / g.pas);
    if (Math.round(vue.current) !== position) onChoisir(Math.round(vue.current));
  }

  function lacher(e: PointerEvent) {
    const g = geste.current;
    geste.current = null;
    if (!g?.glisse) return;
    const arrete = e.type === 'pointercancel' || e.timeStamp - g.instant > 80;
    const elan = arrete ? 0 : borner((g.vitesse * ELAN) / g.pas, parCote);
    const cible = Math.round(vue.current - elan);
    if (cible === position) animer(cible);
    else onChoisir(cible);
  }

  function auClic(e: MouseEvent) {
    // Relâcher après avoir tiré ne doit pas choisir le livre sous le curseur
    if (vientDeGlisser.current && e.detail > 0) return;
    const bouton = (e.target as HTMLElement).closest<HTMLElement>('[data-rang]');
    if (bouton) onChoisir(Number(bouton.dataset.rang));
  }

  function auClavier(e: KeyboardEvent) {
    const pas = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!pas || livres.length < 2 || e.altKey || e.ctrlKey || e.metaKey) return; // Alt+Gauche : page précédente
    e.preventDefault();
    onChoisir(position + pas);
    rail.current!.querySelector<HTMLElement>(`[data-rang="${position + pas}"]`)?.focus({ preventScroll: true });
  }

  return (
    <div className="vitrine">
      <div
        className="etagere"
        role="group"
        aria-label="Livres trouvés, flèches gauche et droite pour parcourir"
        onClick={auClic}
        onKeyDown={auClavier}
        onPointerDown={saisir}
        onPointerMove={tirer}
        onPointerUp={lacher}
        onPointerCancel={lacher}
      >
        <div className="rail" ref={rail}>
          {positions.map((p) => (
            <Emplacement
              key={p}
              livre={livreA(livres, p)!}
              rang={p}
              choisi={p === position}
              repete={estRepete(p - position, livres.length)}
            />
          ))}
        </div>
      </div>
      <button
        type="button"
        className="fleche"
        aria-label="Livre précédent"
        disabled={livres.length < 2}
        onClick={() => onChoisir(position - 1)}
      >
        <FlecheGauche />
      </button>
      <button
        type="button"
        className="fleche"
        aria-label="Livre suivant"
        disabled={livres.length < 2}
        onClick={() => onChoisir(position + 1)}
      >
        <FlecheDroite />
      </button>
    </div>
  );
}

type EmplacementProps = { livre: Livre; rang: number; choisi: boolean; repete: boolean };

const Emplacement = memo(function Emplacement({ livre, rang, choisi, repete }: EmplacementProps) {
  return (
    <button
      type="button"
      className="emplacement nu"
      data-rang={rang}
      aria-label={`${livre.titre}, ${livre.auteur}`}
      aria-current={choisi || undefined}
      aria-hidden={repete || undefined} // les répétitions ne sont pas annoncées aux lecteurs d'écran
      tabIndex={choisi ? 0 : -1}
      style={{ '--rang': rang } as CSSProperties}
    >
      <span className="volume">
        <Couverture livre={livre} />
        <Tranche livre={livre} />
      </span>
    </button>
  );
});

const places = new WeakMap<HTMLElement, number>();

/** `cote` va de -1 (rangé à gauche) à 1 (rangé à droite) ; à 0 le livre est ouvert, face à nous. */
function placer(el: HTMLElement, cote: number) {
  if (places.get(el) === cote) return;
  places.set(el, cote);
  const ferme = Math.abs(cote);
  const volume = el.firstElementChild as HTMLElement;
  el.style.transform = `translateX(calc(var(--ecart) * ${cote}))`;
  // Un livre rangé est une simple tranche plate : la 3D ne sert qu'à ceux qui s'ouvrent
  el.toggleAttribute('data-ouvert', ferme < 1);
  volume.style.transform =
    ferme < 1
      ? `perspective(1400px) translateZ(calc(var(--couv) * ${-ferme / 2})) rotateZ(${-4 * (1 - ferme)}deg) rotateY(${24 + 66 * ferme}deg)`
      : '';
}
