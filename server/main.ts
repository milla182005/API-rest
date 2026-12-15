import { serve } from '@hono/node-server';
import { composer } from './composition';
import { journalDepuisEnvironnement } from './infrastructure/journal/journal';

const PORT = 3001;
const journal = journalDepuisEnvironnement(process.env);

// Sans connexion des usagers, l'API ne répond qu'à cet ordinateur, pas au reste du réseau.
const serveur = serve({ fetch: composer(journal).fetch, hostname: '127.0.0.1', port: PORT }, () =>
  journal.info('API prête', { adresse: `http://localhost:${PORT}/api` }),
);

serveur.on('error', (erreur: NodeJS.ErrnoException) => {
  if (erreur.code === 'EADDRINUSE') journal.error(`Port ${PORT} déjà pris : l'API tourne sans doute dans un autre terminal`);
  else journal.error("L'API n'a pas démarré", { erreur });
  process.exit(1);
});

// Après une erreur non rattrapée, l'état n'est plus sûr : on la note et on s'arrête.
process.on('uncaughtException', (erreur) => {
  journal.error('Erreur non rattrapée', { erreur });
  process.exit(1);
});

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, () => {
    journal.info('Arrêt', { signal });
    process.exit(0);
  });
}
