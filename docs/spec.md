# docs/spec.md - gabarit de départ, à compléter au fil des étapes

Légende :

- [ ] étape non franchie (normal en cours de route)
- [x] étape franchie, avec la preuve notée dans le journal
- [~] garde : ne doit jamais être fausse
- NON MESURABLE : on ne peut pas trancher, à compter à part

# Spec Finder - Sprint 1 [MINIMAL]

Équipe : (noms à compléter par l'étudiant) - Version : v3 du 2026-12-07
Règle : relue au début de chaque séance ; chaque amendement est daté dans le
journal.

## Étape 1 - en mémoire

[x] npm run dev démarre sans erreur -> le terminal affiche l'adresse du serveur
[x] GET /health -> 200, {"ok":true}
[x] Kit chargé une seule fois au démarrage -> readFileSync hors des routes
[x] GET /hotels -> 200, tableau de 3 hôtels
[x] GET /hotels/:id -> 200 la fiche, ou 404 avec corps JSON
[x] GET /chambres -> 200, tableau de 32 chambres
[x] GET /chambres/:id -> 200 la fiche, ou 404 avec corps JSON
[x] req.params.id converti avec Number() -> /hotels/1 répond 200, /hotels/abc répond 404
[x] .env avec PORT et DATABASE_URL -> le fichier existe, il n'est pas commité
[x] README.md et api/.env.example -> un camarade démarre sans poser de question
[x] GET /chambres?prix_max=89 -> 200, 12 chambres ; sans critère, 32

## Étapes 2 à 9

[x] E2 Base MySQL via Prisma : schéma, migration, seed du kit -> tables visibles dans Adminer
[x] E3 Recherche de chambres disponibles -> GET /chambres?... filtre ; TA-004 : du 2026-10-10 au 2026-10-12 la chambre 4 est absente (31 chambres), du 2026-10-11 au 2026-10-13 elle revient (32)
[x] E4 Inscription, connexion JWT 24 h, écritures protégées -> sans jeton 401, mauvais rôle 403
[x] E5 Validation Zod [ACCEPTABLE] -> corps invalide 400, jamais 500
[x] E6 Réservations et statuts -> en_attente, confirmee, refusee, annulee
[x] E7 Documentation Swagger de toutes les routes -> /docs les affiche toutes
[ ] E8 Tests et recette -> npm test passe ; TA-001 à TA-010 consignés dans docs/recette.md (à clore quand l'étudiant a déroulé les lignes marquées « à dérouler »)
[x] E9 API répartie en modules -> client Prisma, middlewares, schémas et routeurs séparés ; app.js branche les routeurs

## Gardes

[~] Aucun secret dans le dépôt : .env est dans .gitignore
[~] Aucune route ne répond 500 sur un id inconnu ou mal formé
[~] Toute erreur a un corps JSON de la même forme : { "erreur": "..." }

## Non mesurable

NON MESURABLE Temps de réponse de la recherche : pas de jeu de données assez grand pour trancher

## Journal

2026-10-06 E7 : documentation OpenAPI de toutes les routes et interface Swagger /docs.
2026-10-06 E8 : ajout des tests API et de la recette client.
2026-10-06 E8 : tests d'intégration réels avec Vitest/Supertest et MySQL seedé.
2026-10-07 E3/E8 : TA-004 vérifie que la chambre 4 redevient disponible ; 51 tests réussis.
2026-10-07 E8/E9 : modules de routes, middlewares, schémas et Prisma vérifiés.
2026-12-04 Vérification par appels API (Claude) : /health 200 {"ok":true} ; /hotels 3 ; /hotels/abc et /hotels/999 404 JSON ; /chambres 32 ; /chambres/abc 404 JSON ; prix_max=89 -> 12 ; TA-004 31 puis 32 ; npm test : 59 tests réussis.
2026-12-04 Recette : TA-001 à TA-010 déroulés par appel API et consignés dans docs/recette.md ; les parcours dans le navigateur restent à dérouler par l'étudiant.
2026-12-04 Amendement : mot de passe minimum 8 caractères (TA-003) ; fichiers renommés spec.md et 0002-rafraichissement-par-le-client.md.
2026-12-07 Relecture contre l'énoncé (avec l'IA, voir docs/ia-journal.md) : modèles au singulier et tables au pluriel (hotels, chambres, comptes, reservations) ; colonne mot_de_passe (elle s'appelait mot_de_passe_clair alors qu'elle contient un haché) ; numero en texte ("101") ; réservation en voyageur_id, date_arrivee, date_depart comme le kit ; migration 20261207100000_francisation, base reconstruite par le seed.
2026-12-07 Jeton : la charge utile porte userId, role, hotelId (au lieu de id, email). Middlewares renommés authRequis, exigeRole, valider.
2026-12-07 Routes : un fichier par ressource branché sous son préfixe (GET /chambres et /chambres/:id quittent hotels.js ; /voyageurs/me quitte auth.js) ; critères de GET /chambres validés par un schéma Zod ; hotel n'accepte plus que l'identifiant (§5.4) ; retrait de GET /me et GET /admin/secret, hors §4.2.
2026-12-07 Périmètre ramené à la fin du sprint 2 : les refus capacité, chambre indisponible et chevauchement à la création viendront des triggers du sprint 3 ; plus de cookie-parser (sprint 3).
2026-12-07 Tests : 10 tests (au lieu de 59), comme le demande l'étape 9 ; npm test : 10 passed.
2026-12-07 Front : pages renommées comme l'énoncé (Recherche, Connexion, Inscription, Reservation, MesReservations), jeton dans src/auth.ts, démo Vite retirée ; npx tsc --noEmit, npm run lint et npm run build passent.

## Sprint 2 - Frontend

[x] E1 Socle frontend : on lance `npm run dev` dans `front/` et la page s'ouvre sur http://localhost:5173 ; l'adresse de l'API est dans `src/config.ts`.
[x] E2 Recherche : on voit la liste des chambres avec leur hôtel ; les filtres interrogent `GET /chambres`.
[x] E3 Authentification : on voit les pages inscription et connexion ; le jeton est gardé en mémoire, les pages privées renvoient à la connexion, la déconnexion marche.
[x] E4 Réservation : on voit la page `/reserver/:id` ; un nombre de personnes supérieur à la capacité est refusé ; « Mes réservations » liste les demandes et permet d'annuler.
[x] E5 Espace hôtelier : on voit ses chambres (créer, modifier, supprimer) et les réservations reçues à confirmer ou refuser.
[~] E6 Finition : on voit un état de chargement, un état vide et un message d'erreur sur chaque page ; validation visuelle ordinateur/mobile à faire.

2026-11-02 Sprint 2, étape 1 : séparation du frontend et de l'API décidée dans ADR 0001.
2026-11-12 Sprint 2, E1 : démarrage Vite, configuration centralisée de l'API et affichage des props de la fiche chambre vérifiés.
2026-11-12 Sprint 2, étape 2 : liste locale des chambres, état vide, sélection, détail et fermeture vérifiés.
2026-11-12 Sprint 2, étape 3 : recherche API par hôtel, dates, capacité, prix et catégorie ; chargement, erreur, résultats vides et CORS vérifiés.
2026-11-18 Sprint 2 : rafraîchissement de « Mes réservations » par le client décidé dans ADR 0002.
2026-12-02 Sprint 1/2 : déconnexion, validation des filtres, contrôle de capacité/chevauchement et parcours d'inscription/réservation/hôtelier ajoutés ; vérification TypeScript, lint et build.
