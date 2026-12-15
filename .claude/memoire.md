# Mémoire du projet

Ce que le code ne dit pas : décisions, préférences, reste à faire. Chargé au début de chaque session par `CLAUDE.md`.

## D'où vient le projet

- Exercice du cours « Clean Architecture et hexagonale » (Ynov, séance 1, page 3) : Léa réserve un livre d'une autre médiathèque et le retire près de chez elle, cinq réservations actives au maximum.
- React et Node, avec de fausses données pour l'instant. Le cours prévoit ensuite PostgreSQL.

## Décisions

- **Même livre réservé plusieurs fois** : autorisé. Seuls le stock et la limite de cinq bloquent.
- **Quantité** : on choisit jusqu'au nombre d'exemplaires disponibles.
- **Apparence** : étagère de livres sombre, barres et boutons en verre dépoli. Garder la recherche, les filtres et le menu du compte.
- **Étagère** : sans fin, et déplaçable à la souris.
- **Page du guichet** : elle n'était pas claire, d'où le titre « Retrait des livres » et la phrase d'explication. La garder compréhensible sans contexte.
- **Trois niveaux de tests** : ils reprennent les pages 31 et 32 du cours (cas d'usage, stockage, code appelant).

## Façon de travailler

- Répondre en français, simplement.
- Code réutilisable, rangé et optimisé : réutiliser une brique avant d'en créer une.
- **Audit** : toujours en faire quatre, sur tout le projet. Bugs, qualité du code, sécurité, puis un audit indépendant par un agent qui n'a pas écrit le code et ne reçoit pas les conclusions des autres. Croiser et vérifier les résultats avant de les présenter.
- Travail directement sur `main`. Ne pas commiter ni pousser sans accord.

## Reste à faire

- Jamais essayé : un vrai téléphone, Firefox, Safari, un lecteur d'écran.
- `server/application` utilise encore les types de `shared/types.ts` (livre, avis) : à séparer si l'API et les cas d'usage évoluent différemment.
- Connexion des usagers et du personnel, retour d'un livre emporté, vraie base de données.
