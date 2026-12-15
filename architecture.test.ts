import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';
import { expect, it } from 'vitest';

// Les règles de rangement du projet (voir CLAUDE.md). Chaque dossier n'importe que ceux de sa liste.
const AUTORISES: Record<string, string[]> = {
  shared: [],
  'server/domain': [],
  'server/application': ['server/domain', 'shared'],
  'server/infrastructure': ['server/application', 'server/domain', 'shared'],
  'client/lib': ['shared'],
  'client/ui': ['client/lib'],
  'client/livres': ['client/ui', 'client/lib', 'shared'],
  'client/reservations': ['client/livres', 'client/ui', 'client/lib', 'shared'],
  'client/app': ['client/pages', 'client/ui', 'client/lib', 'shared'],
  'client/pages': ['client/reservations', 'client/livres', 'client/ui', 'client/lib', 'shared'],
};

/** Paquets externes permis au cœur : aucun, sauf de quoi tirer un code au hasard. Les autres dossiers sont libres. */
const PAQUETS: Record<string, string[]> = { shared: [], 'server/domain': ['node:crypto'], 'server/application': [] };

const sourcesDe = (dossier: string) =>
  readdirSync(join(import.meta.dirname, dossier), { recursive: true, encoding: 'utf8' })
    .map((f) => posix.join(dossier, f.replaceAll('\\', '/')))
    .filter((f) => /\.tsx?$/.test(f) && !/\.test\.tsx?$/.test(f)); // un test peut utiliser les adapters en mémoire

const importsDe = (source: string) => [...source.matchAll(/\b(?:from|import)\s*\(?\s*(['"`])([^'"`]+)\1/g)].map((m) => m[2]);

/** Imports d'un fichier qui sortent de ce qui est permis à son dossier. */
function interdits(dossier: string, fichier: string, source: string) {
  return importsDe(source).filter((cible) => {
    if (!cible.startsWith('.')) return dossier in PAQUETS && !PAQUETS[dossier].includes(cible);
    const chemin = posix.join(dirname(fichier), cible);
    return ![dossier, ...AUTORISES[dossier]].some((d) => chemin.startsWith(`${d}/`));
  });
}

it.each(Object.keys(AUTORISES))('%s respecte le sens des dépendances', (dossier) => {
  const sources = sourcesDe(dossier);
  expect(sources.length).toBeGreaterThan(0);

  const trouves = sources.flatMap((fichier) =>
    interdits(dossier, fichier, readFileSync(join(import.meta.dirname, fichier), 'utf8')).map((cible) => `${fichier} importe ${cible}`),
  );
  expect(trouves).toEqual([]);
});

it.each(["import { Hono } from 'hono';", 'import { livres } from "../infrastructure/memoire/donnees";', "await import('../application/ports');"])(
  'repère %s dans le domaine',
  (source) => expect(interdits('server/domain', 'server/domain/stock.ts', source)).toHaveLength(1),
);
