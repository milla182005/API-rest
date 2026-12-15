import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';
import { expect, it } from 'vitest';

// Les règles de rangement du projet (voir CLAUDE.md). Chaque dossier n'importe que ceux de sa liste.
const AUTORISES: Record<string, string[]> = {
  shared: [],
  'server/domain': ['shared'],
  'server/application': ['server/domain', 'shared'],
  'server/infrastructure': ['server/application', 'server/domain', 'shared'],
  'client/lib': ['shared'],
  'client/ui': ['client/lib'],
  'client/livres': ['client/ui', 'client/lib', 'shared'],
  'client/reservations': ['client/livres', 'client/ui', 'client/lib', 'shared'],
  'client/pages': ['client/reservations', 'client/livres', 'client/ui', 'client/lib', 'shared'],
};

const sourcesDe = (dossier: string) =>
  readdirSync(join(import.meta.dirname, dossier), { recursive: true, encoding: 'utf8' })
    .map((f) => posix.join(dossier, f.replaceAll('\\', '/')))
    .filter((f) => /\.tsx?$/.test(f) && !/\.test\.tsx?$/.test(f)); // un test peut utiliser les adapters en mémoire

const importsDe = (fichier: string) =>
  [...readFileSync(join(import.meta.dirname, fichier), 'utf8').matchAll(/(?:from|import)\s*\(?\s*'(\.[^']+)'/g)].map((m) =>
    posix.join(dirname(fichier), m[1]),
  );

it.each(Object.entries(AUTORISES))('%s respecte le sens des dépendances', (dossier, autorises) => {
  const sources = sourcesDe(dossier);
  expect(sources.length).toBeGreaterThan(0);

  const interdits = sources.flatMap((fichier) =>
    importsDe(fichier)
      .filter((cible) => ![dossier, ...autorises].some((d) => cible.startsWith(`${d}/`)))
      .map((cible) => `${fichier} importe ${cible}`),
  );
  expect(interdits).toEqual([]);
});
