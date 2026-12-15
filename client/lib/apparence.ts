import type { CSSProperties } from 'react';
import type { Livre } from '../../shared/types';

// Chaque livre reçoit une apparence fixe, tirée de son identifiant.

const PALETTES = [
  { fond: '#1d3a7a', encre: '#eef1f6', accent: '#f2c230' },
  { fond: '#141414', encre: '#f0533a', accent: '#e9e4d8' },
  { fond: '#c9b79a', encre: '#1b1b1b', accent: '#b3261e' },
  { fond: '#123c33', encre: '#63dcb7', accent: '#f0e9d6' },
  { fond: '#b9231b', encre: '#fff3df', accent: '#141414' },
  { fond: '#9a92cc', encre: '#17152a', accent: '#f7f4ff' },
  { fond: '#17313a', encre: '#f0d35a', accent: '#d9583a' },
  { fond: '#d98a2b', encre: '#1a1208', accent: '#fff6e0' },
];
const POLICES = [
  "'Newsreader Variable', Georgia, serif",
  "'Anton', Impact, sans-serif",
  "'Bricolage Grotesque Variable', sans-serif",
  "'Caveat Brush', cursive",
];
const NB_MOTIFS = 3;

export function apparence(livre: Livre) {
  const n = Number(livre.id.replace(/\D/g, ''));
  const palette = PALETTES[(n * 3) % PALETTES.length];
  const motLePlusLong = Math.max(...livre.titre.split(/[\s-]/).map((mot) => mot.length));

  return {
    motif: n % NB_MOTIFS,
    style: {
      '--fond-livre': palette.fond,
      '--encre-livre': palette.encre,
      '--accent-livre': palette.accent,
      '--police-livre': POLICES[(n + Math.floor(n / 4)) % POLICES.length],
      // Le titre remplit la couverture (mot le plus long) et la tranche (titre entier) sans déborder
      '--corps-couverture': `${Math.min(14, 138 / motLePlusLong)}cqw`,
      '--corps-tranche': `${Math.min(9, 125 / livre.titre.length)}cqh`,
    } as CSSProperties,
  };
}
