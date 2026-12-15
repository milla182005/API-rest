# Portail des médiathèques

Réserver un livre d'une autre médiathèque du réseau et le retirer près de chez soi.
Règle : cinq réservations actives au maximum par usager. Une réservation peut porter sur
plusieurs exemplaires du même livre, dans la limite du stock disponible.

React + Vite pour le front, Node + Hono pour l'API, en TypeScript. Les données sont fausses
et en mémoire : elles repartent de zéro à chaque redémarrage du serveur.

Les usagers notent les livres de une à cinq étoiles, une note par personne et par livre.

Chaque réservation a un QR code de retrait. Au guichet (`/guichet`), on le scanne ou on tape le code,
puis on confirme la remise des livres.

## Lancer

Il faut Node 22 ou plus.

```
npm install
npm start
```

Puis ouvrir http://localhost:5173 (l'API tourne sur le port 3001).

Autres commandes : `npm run build`, et `npm run check` qui vérifie les types, construit le site et lance tous les tests.

## Tests

| Niveau | Ce qu'il vérifie | Où | Commande |
| --- | --- | --- | --- |
| Unitaire | Une règle, un cas d'usage avec le dépôt en mémoire, une fonction du site | `*.test.ts`, à côté du code | `npm run test:unitaires` |
| Intégration | Les routes HTTP, le stockage et le journal branchés ensemble | `*.integration.test.ts` | `npm run test:integration` |
| Bout en bout | Les parcours d'un usager, dans un vrai navigateur sur le site construit | `e2e/*.spec.ts` | `npm run test:e2e` |

`npm test` lance les trois. Les tests bout en bout utilisent le Chrome installé ; pour Edge, mettre la variable
`E2E_NAVIGATEUR` à `msedge`. En cas d'échec, une capture d'écran et le journal du serveur sont dans `e2e/resultats`.

## Journal du serveur

Chaque requête a une référence, reprise sur toutes ses lignes et dans l'en-tête `X-Request-Id` :

```
14:20:27 INFO  réservation : refus requete=3983ef54 usagerId=lea documentId=l18 retraitId=tilleuls quantite=1 raison=limite-atteinte
14:20:27 INFO  POST /api/reservations requete=3983ef54 statut=409 duree=2ms
```

| Niveau | Contenu |
| --- | --- |
| `error` | Pannes avec leur pile, plantages du site dans le navigateur |
| `warn` | Requêtes de plus de 500 ms, mauvais réglage |
| `info` (par défaut) | Décisions (réservation, annulation, retrait, note), écritures et requêtes refusées |
| `debug` | Aussi les simples lectures |

Deux variables le règlent : `LOG_LEVEL` (`debug`, `info`, `warn`, `error`, `silent`) et `LOG_FORMAT` (`texte` ou `json`).
Dans PowerShell : `$env:LOG_LEVEL='debug'; npm start`. Les codes de retrait n'y sont jamais écrits.

## Où est quoi

| Dossier | Contenu |
| --- | --- |
| `server/domain` | Les règles : réservations, stock, notes |
| `server/application` | Les cas d'usage (chercher, noter, réserver, annuler, changer le lieu, retirer) et les ports |
| `server/infrastructure` | `http` pour les routes, `memoire` pour les adapters et les fausses données, `journal` pour les logs |
| `server/composition.ts` | Choisit et branche les adapters |
| `client/app`, `client/pages` | Cadre du site et pages |
| `client/livres`, `client/reservations` | Composants de chaque domaine |
| `client/ui`, `client/lib` | Briques et fonctions réutilisables |
| `e2e` | Les tests dans un navigateur |
| `shared` | Les types échangés entre les deux |

Le détail, les conventions et la marche à suivre pour ajouter une fonctionnalité sont dans [CLAUDE.md](CLAUDE.md).

Les dépendances vont toujours vers `domain`. Pour passer à une vraie base, écrire dans `infrastructure`
les quatre adapters `Catalogue`, `DepotReservations`, `DepotNotes` et `Transaction`, leur faire passer les tests
de `infrastructure/contrats`, puis les brancher dans `composition.ts`. Le domaine et les cas d'usage ne changent pas.

## Ce qui manque encore

- Aucune connexion : on est toujours Léa, et l'espace bibliothécaire est ouvert à tous.
- Le retour d'un livre emporté n'est pas géré.
- Le QR code pointe vers l'adresse du site : avec `localhost`, un téléphone ne peut pas l'ouvrir.
