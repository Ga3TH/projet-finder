/**
 * @openapi
 * components:
 *   schemas:
 *     Erreur:
 *       type: object
 *       required: [erreur]
 *       properties:
 *         erreur:
 *           type: string
 *           example: Corps invalide
 *         erreurs:
 *           type: array
 *           description: Issues Zod (400 de validation uniquement).
 *           items:
 *             type: object
 *             properties:
 *               path:
 *                 type: array
 *                 items:
 *                   type: string
 *               message:
 *                 type: string
 *     Hotel:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *         nom:
 *           type: string
 *         etoiles:
 *           type: integer
 *         adresse:
 *           type: string
 *         codePostal:
 *           type: string
 *         ville:
 *           type: string
 *         telephone:
 *           type: string
 *         email:
 *           type: string
 *           format: email
 *         gerant:
 *           type: string
 *         description:
 *           type: string
 *     Chambre:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *         hotelId:
 *           type: integer
 *         numero:
 *           type: integer
 *         categorie:
 *           type: string
 *         capacite:
 *           type: integer
 *         prixNuit:
 *           type: integer
 *         description:
 *           type: string
 *         disponible:
 *           type: boolean
 *         hotel:
 *           $ref: '#/components/schemas/Hotel'
 *     ComptePublic:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *         email:
 *           type: string
 *           format: email
 *         role:
 *           type: string
 *           enum: [voyageur, hotelier, admin]
 *         hotelId:
 *           type: integer
 *           nullable: true
 *     Profil:
 *       allOf:
 *         - $ref: '#/components/schemas/ComptePublic'
 *         - type: object
 *           properties:
 *             nom:
 *               type: string
 *             prenom:
 *               type: string
 *             telephone:
 *               type: string
 *               nullable: true
 *     Reservation:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *         chambreId:
 *           type: integer
 *         compteId:
 *           type: integer
 *         dateDebut:
 *           type: string
 *           format: date-time
 *         dateFin:
 *           type: string
 *           format: date-time
 *         nbPersonnes:
 *           type: integer
 *           minimum: 1
 *         demandeSpeciale:
 *           type: string
 *           nullable: true
 *         statut:
 *           type: string
 *           enum: [en_attente, confirmee, refusee, annulee]
 *         chambre:
 *           type: object
 *           properties:
 *             numero:
 *               type: integer
 *             hotel:
 *               type: object
 *               properties:
 *                 nom:
 *                   type: string
 *     Inscription:
 *       type: object
 *       additionalProperties: false
 *       required: [email, motDePasse]
 *       properties:
 *         email:
 *           type: string
 *           format: email
 *         motDePasse:
 *           type: string
 *           minLength: 6
 *         nom:
 *           type: string
 *           minLength: 1
 *         prenom:
 *           type: string
 *           minLength: 1
 *         role:
 *           type: string
 *           description: Ignoré, le rôle est toujours voyageur.
 *         hotelId:
 *           type: integer
 *           description: Ignoré, hotelId vaut toujours null.
 *         telephone:
 *           type: string
 *     Connexion:
 *       type: object
 *       additionalProperties: false
 *       required: [email, motDePasse]
 *       properties:
 *         email:
 *           type: string
 *           format: email
 *         motDePasse:
 *           type: string
 *     ChambreCreation:
 *       type: object
 *       additionalProperties: false
 *       required: [numero, categorie, capacite, prixNuit]
 *       properties:
 *         numero:
 *           type: integer
 *           minimum: 1
 *         categorie:
 *           type: string
 *           enum: [simple, double, familiale, suite]
 *         capacite:
 *           type: integer
 *           minimum: 1
 *         prixNuit:
 *           type: integer
 *           minimum: 0
 *         description:
 *           type: string
 *         disponible:
 *           type: boolean
 *       description: L'hôtel est déterminé par le compte hôtelier authentifié.
 *       example:
 *         numero: 301
 *         categorie: double
 *         capacite: 2
 *         prixNuit: 99
 *         description: Lit double, vue sur le port.
 *         disponible: true
 *     ChambreModification:
 *       type: object
 *       additionalProperties: false
 *       properties:
 *         numero:
 *           type: integer
 *           minimum: 1
 *         categorie:
 *           type: string
 *           enum: [simple, double, familiale, suite]
 *         capacite:
 *           type: integer
 *           minimum: 1
 *         prixNuit:
 *           type: integer
 *           minimum: 0
 *         description:
 *           type: string
 *         disponible:
 *           type: boolean
 *       example:
 *         prixNuit: 109
 *         disponible: true
 *     ReservationCreation:
 *       type: object
 *       additionalProperties: false
 *       required: [chambreId, dateDebut, dateFin, nbPersonnes]
 *       properties:
 *         chambreId:
 *           type: integer
 *           minimum: 1
 *         dateDebut:
 *           type: string
 *           format: date
 *         dateFin:
 *           type: string
 *           format: date
 *         nbPersonnes:
 *           type: integer
 *           minimum: 1
 *         demandeSpeciale:
 *           type: string
 *           maxLength: 500
 *       example:
 *         chambreId: 4
 *         dateDebut: '2027-06-10'
 *         dateFin: '2027-06-12'
 *         nbPersonnes: 2
 *         demandeSpeciale: Lit bébé si disponible.
 *     ReservationModification:
 *       type: object
 *       additionalProperties: false
 *       required: [statut]
 *       properties:
 *         statut:
 *           type: string
 *           enum: [confirmee, refusee]
 *     ModificationProfilVoyageur:
 *       type: object
 *       additionalProperties: false
 *       properties:
 *         telephone:
 *           type: string
 *           minLength: 6
 *         nom:
 *           type: string
 *           minLength: 1
 *         prenom:
 *           type: string
 *           minLength: 1
 *     ReponseInscription:
 *       type: object
 *       properties:
 *         message:
 *           type: string
 *           example: Compte créé
 *         compte:
 *           $ref: '#/components/schemas/ComptePublic'
 *     ReponseConnexion:
 *       type: object
 *       properties:
 *         token:
 *           type: string
 *           description: JWT à coller dans le bouton Authorize de Swagger UI.
 *         compte:
 *           $ref: '#/components/schemas/ComptePublic'
 *   responses:
 *     Erreur400:
 *       description: Corps, paramètres ou dates invalides.
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Erreur'
 *     Erreur401:
 *       description: Jeton absent, invalide ou identifiants incorrects.
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Erreur'
 *     Erreur403:
 *       description: Rôle insuffisant ou ressource hors du périmètre autorisé.
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Erreur'
 *     Erreur404:
 *       description: Ressource introuvable.
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Erreur'
 *     Erreur409:
 *       description: Conflit avec l'état actuel de la ressource.
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Erreur'
 */
export {};
