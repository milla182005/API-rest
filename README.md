# Portail des médiathèques

Réserver un livre d'une autre médiathèque du réseau et le retirer près de chez soi.
Règle : cinq réservations actives au maximum par usager. Chaque exemplaire réservé compte pour une,
et on ne peut pas réserver plus que les exemplaires disponibles.

React + Vite pour le front, Node + Hono pour l'API, en TypeScript. Les données sont fausses
et en mémoire : elles repartent de zéro à chaque redémarrage du serveur.

## Lancer

Il faut Node 22 ou plus.

```
npm install
npm start
```

Puis ouvrir http://localhost:5173 (l'API tourne sur le port 3001).

Autres commandes : `npm test`, `npm run typecheck`, `npm run build`.

## Où est quoi

| Dossier | Contenu |
| --- | --- |
| `server/domain` | La règle des cinq réservations, l'entité `Reservation` |
| `server/application` | Les cas d'usage (réserver, annuler, changer le retrait) et les ports |
| `server/infrastructure` | Routes HTTP, dépôt et catalogue en mémoire, fausses données |
| `server/main.ts` | Choisit et branche les adapters |
| `client/pages` | Catalogue, Mes réservations, Mon compte |
| `client/components`, `client/layouts` | Menu du compte, fenêtres, couvertures, en-tête |
| `shared` | Les types échangés entre les deux |

Les dépendances vont toujours vers `domain`. Pour passer à une vraie base, écrire un autre
`DepotReservations` dans `infrastructure` et le brancher dans `main.ts`.
