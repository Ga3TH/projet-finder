# Recette client - Finder

Chaque ligne est un test d'acceptation (TA). Une ligne dont la colonne
« résultat » indique « à dérouler » n'a pas encore été jouée : l'étudiant la
joue lui-même et note la date, le résultat et son nom.

Préparation : base seedée (`npx prisma db seed` dans `api`), API lancée
(`npm run dev` dans `api`). Le seed efface les données Finder de la base
configurée : ne le lancer que sur une base de développement.

| ID | Action | Résultat attendu | Date | Résultat | Déroulé par |
| --- | --- | --- | --- | --- | --- |
| TA-001 | S'inscrire avec un email valide (`POST /auth/register`, ou page `/inscription`). | 201 ; le compte est créé et le voyageur est connecté dans la foulée (login possible aussitôt, jeton reçu). | 2026-12-04 | Réussi : inscription 201, login 200 avec jeton (appels API). Le « connecté dans la foulée » du front reste à voir dans le navigateur. | Claude (vérification automatique) |
| TA-002 | S'inscrire une seconde fois avec le même email. | 409 avec `{"erreur":"..."}`. | 2026-12-04 | Réussi : 409 « Cet email est déjà utilisé ». | Claude (vérification automatique) |
| TA-003 | Se connecter (`POST /auth/login`) ; essayer d'inscrire un compte avec un mot de passe de moins de 8 caractères. | Connexion : 200 et un jeton JWT. Mot de passe < 8 caractères : refus 400 avec un message clair. | 2026-12-04 | Réussi (après correction du schéma à 8 caractères, rejoué le même jour) : connexion 200 + jeton ; 7 caractères refusés en 400 « Le mot de passe doit faire au moins 8 caractères ». Test automatique ajouté dans `api/tests/auth.test.js`. (Premier passage : le schéma acceptait 6 caractères.) | Claude (vérification automatique) |
| TA-004 | Rechercher les chambres du 2026-10-10 au 2026-10-12, puis du 2026-10-11 au 2026-10-13. | 31 chambres sans la chambre 4, puis 32 chambres avec la chambre 4. | 2026-12-04 | Réussi : 31 sans l'id 4, puis 32 avec l'id 4. Même vérification dans `api/tests/rooms.test.js`. | Claude (vérification automatique) |
| TA-005 | Un voyageur réserve une chambre libre ; l'hôtelier ouvre ses réservations reçues. | 201 ; la réservation est `en_attente` et apparaît côté hôtelier. | 2026-12-04 | Réussi : 201 `en_attente`, présente dans `GET /reservations/received` de l'hôtelier. | Claude (vérification automatique) |
| TA-006 | L'hôtelier confirme ou refuse ; le voyageur ouvre « Mes réservations ». | Le voyageur lit le nouveau statut (revenir sur la page suffit, voir décision 0002). | 2026-12-04 | Partiel : confirmation 200, et `GET /reservations/mine` rend `confirmee`. Le refus et l'affichage dans la page « Mes réservations » restent à dérouler dans le navigateur. | Claude (vérification automatique) |
| TA-007 | Le voyageur annule sa réservation, puis réserve de nouveau la même chambre aux mêmes dates. | Statut `annulee` ; la chambre est de nouveau réservable (201). | 2026-12-04 | Réussi : annulation 200 `annulee`, nouvelle réservation 201. | Claude (vérification automatique) |
| TA-008 | Un voyageur tente de modifier une chambre (`PATCH /chambres/:id`). | 403 avec `{"erreur":"..."}`. | 2026-12-04 | Réussi : 403 « Rôle insuffisant ». | Claude (vérification automatique) |
| TA-009 | Un hôtelier ouvre `GET /reservations/received`. | Il ne voit que les réservations de SON hôtel. | 2026-12-04 | Réussi : hôtelier 1 voit 7 réservations, toutes de l'hôtel 1 ; hôtelier 2 en voit 4, toutes de l'hôtel 2. | Claude (vérification automatique) |
| TA-010 | Ouvrir `GET /health`. | 200 et `{"ok":true}`. | 2026-12-04 | Réussi : 200 `{"ok":true}`. | Claude (vérification automatique) |

Les données de test créées pour ces vérifications ont été effacées en relançant
le seed.

## Tests automatiques

`npm test` dans `api` lance les tests Vitest/Supertest (`api/tests/*.test.js`).
Ils vérifient les routes, les codes 400, 401, 403, 404 et 409, et couvrent
l'authentification, les chambres, la recherche et les réservations. Les
numéros « TA-xxx » dans les titres de ces tests datent du sprint 1 et ne
correspondent plus à la numérotation de ce tableau, sauf TA-004.

## Parcours à vérifier dans le navigateur (à dérouler)

| Action | Résultat attendu | Date | Résultat | Déroulé par |
| --- | --- | --- | --- | --- |
| Créer un compte depuis `/inscription`, puis réutiliser la même adresse. | La première inscription mène à la connexion ; la seconde affiche l'erreur de l'API sans vider le formulaire. | à dérouler | à dérouler | |
| Se connecter puis réserver depuis `/recherche`. | `/reserver/:id` affiche la chambre ; un nombre de personnes supérieur à la capacité est refusé. | à dérouler | à dérouler | |
| Annuler une réservation depuis « Mes réservations ». | La liste est relue ; le statut devient « Annulée » et le bouton disparaît. | à dérouler | à dérouler | |
| Laisser « Mes réservations », faire confirmer la demande par l'hôtelier, puis revenir sur la page. | Le nouveau statut est affiché (TA-006). | à dérouler | à dérouler | |
| Se déconnecter depuis une page protégée. | Le menu se met à jour ; `/mes-reservations` redirige vers la connexion. | à dérouler | à dérouler | |
| Se connecter en hôtelier. | L'espace hôtelier ne montre que ses chambres et ses réservations. | à dérouler | à dérouler | |
| Répéter les parcours en largeur mobile et ordinateur. | Formulaires et listes utilisables ; états chargement, erreur et vide visibles. | à dérouler | à dérouler | |
