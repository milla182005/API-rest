import type { ReactNode } from 'react';

// Toutes les icônes du site. Elles sont décoratives : le nom accessible va sur le bouton.

function Icone({ largeur, hauteur, children }: { largeur: number; hauteur: number; children: ReactNode }) {
  return (
    <svg width={largeur} height={hauteur} viewBox={`0 0 ${largeur} ${hauteur}`} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      {children}
    </svg>
  );
}

export const Loupe = () => (
  <Icone largeur={20} hauteur={20}>
    <circle cx="8.5" cy="8.5" r="6.5" />
    <path d="m13.5 13.5 5 5" />
  </Icone>
);
export const Chevron = () => (
  <Icone largeur={12} hauteur={8}>
    <path d="m1 1 5 5 5-5" />
  </Icone>
);
export const FlecheGauche = () => (
  <Icone largeur={22} hauteur={14}>
    <path d="M22 7H2M8 1 2 7l6 6" />
  </Icone>
);
export const FlecheDroite = () => (
  <Icone largeur={22} hauteur={14}>
    <path d="M0 7h20M14 1l6 6-6 6" />
  </Icone>
);
export const Moins = () => (
  <Icone largeur={16} hauteur={16}>
    <path d="M2 8h12" />
  </Icone>
);
export const Plus = () => (
  <Icone largeur={16} hauteur={16}>
    <path d="M2 8h12M8 2v12" />
  </Icone>
);
