# Portail des médiathèques

Guide pour travailler dans ce projet. La présentation et l'installation sont dans [README.md](README.md).
Le code, les textes et les commentaires sont en français.

@.claude/memoire.md

## Mémoire

La mémoire de ce projet est dans `.claude/memoire.md`, importée ci-dessus. C'est là qu'il faut retenir une décision, une préférence
ou un reste à faire, pas dans la mémoire personnelle de Claude sur l'ordinateur.

- Corriger ou supprimer une ligne dépassée plutôt que d'en ajouter une qui la contredit.
- Ne pas y répéter ce que disent le code, ce guide ou l'historique Git.
- Le dépôt est partagé : aucun mot de passe, aucune information personnelle.

## Commandes

- `npm start` : API (3001) et site (5173) ensemble, rechargés à chaque modification. Souvent déjà lancé : regarder les ports avant d'en lancer un autre.
- `npm run check` : types, build et les trois niveaux de tests (environ 30 s). À passer avant de dire que c'est fini.
- `npm run test:unitaires`, `test:integration`, `test:e2e` : un seul niveau.
- `npx vitest run server/application/noter-livre.test.ts` ou `npx playwright test e2e/reservations.spec.ts` : un seul fichier. Playwright teste `dist`, donc lancer `npm run build` avant.

## Règles métier

- Cinq réservations actives au maximum par usager, quelle que soit la quantité de chacune.
- La quantité réservée ne dépasse pas les exemplaires disponibles.
- Retirer une réservation libère la place mais pas les exemplaires. L'annuler libère les deux.
- Une réservation retirée ou annulée ne change plus ; son code de retrait ne sert qu'une fois.
- Une note va de 1 à 5 étoiles, une seule par usager et par livre.

## Serveur

Les dépendances vont vers `domain` : `infrastructure` → `application` → `domain`.

| Où | Quoi |
| --- | --- |
| `server/domain` | Les règles, sans dépendance technique (seule exception : `node:crypto`, pour tirer les codes) |
| `server/application` | Un cas d'usage par fichier, avec son test à côté ; `ports.ts` décrit ce dont ils ont besoin |
| `server/infrastructure/http` | Routes par sujet (`livres`, `reservations`, `retraits`), `app.ts` les assemble, `contexte.ts` contient ce qu'elles partagent, `proteger.ts` refuse les autres sites |
| `server/infrastructure/memoire` | Adapters en mémoire et fausses données (`donnees.ts`) |
| `server/infrastructure/journal` | `journal.ts` écrit les lignes, `tracer.ts` entoure les cas d'usage pour noter leurs décisions |
| `server/infrastructure/contrats` | Tests que tout adapter d'un port doit passer, en mémoire ou PostgreSQL : un contrat par port |
| `server/composition.ts` | Le seul endroit qui choisit les adapters et fixe l'usager connecté (Léa) |
| `shared/types.ts` | Types échangés entre le serveur et le site |

Un cas d'usage a une méthode `executer` et renvoie un refus typé (`{ ok: false, raison }` ou `{ accepte: false, raison }`),
jamais une exception. La route traduit la raison en statut HTTP et en phrase pour l'usager.
Une route n'appelle que des cas d'usage, même pour une simple lecture, jamais un port directement.
Lire puis écrire des réservations se fait dans `transaction.executer((depot) => …)`, avec le `depot` reçu et aucun autre,
sinon deux demandes simultanées dépassent la limite.
`Reservation.creer` fait une nouvelle réservation ; un adapter relit une réservation existante avec `Reservation.restaurer(etat)`.
Modifier une réservation ne suffit pas : sans `depot.enregistrer`, rien n'est gardé.

### Journal

- Passer par le port `Journal`, jamais par `console.log`. Les cas d'usage ne le connaissent pas : `tracer` les entoure dans `composition.ts`.
- Ne jamais y écrire un code de retrait (il suffit pour emporter les livres), un prénom ou le texte d'une recherche. Noter des identifiants.
- Les requêtes et les pannes sont déjà notées par `http/journaliser.ts` : ne pas les noter une deuxième fois dans une route.
- `error` demande une intervention. Un refus normal (limite atteinte, stock épuisé) est une `info`.

## Tests

| Je change | J'écris |
| --- | --- |
| Une règle, un cas d'usage, une fonction | `*.test.ts` à côté, avec les adapters en mémoire |
| Une route, un adapter, le journal | `*.integration.test.ts` ; pour un nouvel adapter, rejouer son contrat |
| Un parcours visible par l'usager | `e2e/*.spec.ts`, en important `test` et `expect` de `e2e/site.ts` |

- Tester au niveau le plus bas possible : les cas limites en unitaire, seulement les parcours en bout en bout.
- Chaque test e2e a son propre serveur et ses données de départ. Il échoue si le site plante, sauf `plantageAttendu`.
- Dans `e2e`, chercher les éléments par rôle et nom visible, pas par classe CSS.

## Site

| Où | Quoi |
| --- | --- |
| `client/app` | Cadre du site : routes, en-tête, menu du compte, page d'erreur |
| `client/pages` | Une page par adresse ; elle assemble, elle ne dessine pas |
| `client/livres` | Étagère, couvertures, fiche, filtres, tris |
| `client/reservations` | Cartes, fenêtres de réservation, places, fiche du guichet |
| `client/ui` | Briques réutilisables qui ne connaissent ni les livres ni les réservations |
| `client/lib` | Appels à l'API, accès au compte, petites fonctions |
| `client/styles` | `variables.css` (couleurs, verre) et `base.css` (balises, classes communes) |

### Avant de créer quelque chose, regarder s'il existe

| Besoin | Utiliser |
| --- | --- |
| Charger des données | `useApi(chemin)` → `data`, `error`, `reload` |
| Envoyer une action | `useAction()` → `lancer`, `enCours`, `erreur`, avec `api(chemin, options)` |
| Compte, médiathèques, message de réussite | `usePortail()` → `compte`, `mediatheques`, `terminer(message)` |
| Titre de l'onglet | `useTitre(titre)` |
| Fenêtre, avec ou sans validation | `<Dialogue>` |
| Message d'erreur | `<Erreur>` |
| Choisir un nombre | `<Compteur>` |
| Note en étoiles | `<Etoiles>` |
| Liste « libellé : valeur » | `<Infos>` |
| Icône | `ui/Icones.tsx`, ne pas écrire de `<svg>` ailleurs |
| Accord au pluriel | `pluriel(nombre, mot)` |
| Couverture d'un livre | `<Couverture>` |
| Choisir le lieu de retrait | `<ChoixRetrait>` |

Classes communes : `.verre`, `.colonne`, `.boutons`, `.infos`, `.vide`, `.doux`, `.statut`, `.alerte`, `.refus`, `.invisible`.
Boutons : normal, `.discret`, `.danger` (se combinent), `.nu` pour partir d'un bouton sans matière.

### Style

- Le CSS d'un composant est dans un fichier du même nom, à côté de lui, importé par lui. Les classes sont globales : vérifier que le nom est libre.
- Une couleur utilisée à plusieurs endroits va dans `variables.css`.
- Le verre doit rester lisible avec `prefers-reduced-transparency` ; tester aussi à 375 px de large.

## Ajouter une fonctionnalité

1. La règle dans `domain`, si elle existe sans technique.
2. Le cas d'usage et son test dans `application`, un port de plus si besoin.
3. L'adapter dans `infrastructure/memoire`, puis le branchement dans `composition.ts`, entouré de `tracer`.
4. La route dans `infrastructure/http`, le type échangé dans `shared/types.ts`, un cas dans `app.integration.test.ts`.
5. Le composant dans `livres` ou `reservations` ; dans `ui` seulement s'il ne connaît pas le métier.
6. Un parcours dans `e2e` si l'usager voit quelque chose de nouveau.

Un nouveau tri se résume à une ligne dans `client/livres/tris.ts`.

## Pièges

- `architecture.test.ts` échoue si un dossier importe ce qu'il ne doit pas, ou si `domain` et `application` importent un paquet. Corriger l'import, pas la liste.
- `proteger.ts` n'accepte que `localhost` et `127.0.0.1` : au déploiement, y mettre le nom de domaine du site, sinon tout répond 403.
- `Etagere.tsx` anime en écrivant dans le DOM, sans passer par l'état React : sinon glisser redevient lent.
- Les données repartent de zéro à chaque redémarrage du serveur, donc à chaque fichier serveur modifié.
- Site vide avec « does not provide an export » après beaucoup de fichiers modifiés : Vite a gardé une version incomplète, relancer `npm start`.
