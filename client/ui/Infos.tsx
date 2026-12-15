import type { ReactNode } from 'react';

/** Liste « libellé : valeur ». La classe donne la mise en page. */
export function Infos({ className, lignes }: { className?: string; lignes: [libelle: string, valeur: ReactNode][] }) {
  return (
    <dl className={className}>
      {lignes.map(([libelle, valeur]) => (
        <div key={libelle}>
          <dt>{libelle}</dt>
          <dd>{valeur}</dd>
        </div>
      ))}
    </dl>
  );
}
