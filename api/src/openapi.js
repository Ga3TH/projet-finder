// src/openapi.js : la spécification OpenAPI servie sur /docs.
// Les composants partagés sont décrits ici ; chaque route porte son bloc @openapi dans son fichier.
import path from "node:path";
import swaggerJsdoc from "swagger-jsdoc";

const reponseErreur = (description) => ({
  description,
  content: { "application/json": { schema: { $ref: "#/components/schemas/Erreur" } } },
});

const hotel = {
  type: "object",
  properties: {
    id: { type: "integer", example: 1 },
    nom: { type: "string", example: "Amor" },
    etoiles: { type: "integer", example: 3 },
    adresse: { type: "string" },
    codePostal: { type: "string", example: "17000" },
    ville: { type: "string" },
    telephone: { type: "string" },
    email: { type: "string" },
    gerant: { type: "string" },
    description: { type: "string" },
  },
};

const chambreSaisie = {
  type: "object",
  required: ["numero", "categorie", "capacite", "prixNuit"],
  properties: {
    numero: { type: "string", example: "301" },
    categorie: { type: "string", enum: ["simple", "double", "familiale", "suite"], example: "double" },
    capacite: { type: "integer", minimum: 1, maximum: 10, example: 2 },
    prixNuit: { type: "integer", minimum: 1, example: 99 },
    description: { type: "string", example: "Lit double, vue sur le port." },
    disponible: { type: "boolean", example: true },
  },
};

export default swaggerJsdoc({
  definition: {
    openapi: "3.0.0",
    info: {
      title: "API Finder",
      version: "1.0.0",
      description: "Réservation de chambres d'hôtel pour le groupement Amor, Byzance et Caraïbes.",
    },
    components: {
      securitySchemes: { bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" } },
      schemas: {
        Erreur: {
          type: "object",
          properties: { erreur: { type: "string" }, erreurs: { type: "array", items: { type: "object" } } },
        },
        Hotel: hotel,
        ChambreSaisie: chambreSaisie,
        Chambre: {
          allOf: [
            chambreSaisie,
            {
              type: "object",
              properties: { id: { type: "integer" }, hotelId: { type: "integer" }, hotel: hotel },
            },
          ],
        },
        Inscription: {
          type: "object",
          required: ["email", "motDePasse", "nom", "prenom"],
          properties: {
            email: { type: "string", example: "nouveau@mail.example" },
            motDePasse: { type: "string", minLength: 8, example: "Voyage-2026!" },
            nom: { type: "string", example: "Durand" },
            prenom: { type: "string", example: "Léa" },
            telephone: { type: "string", example: "06 12 34 56 78" },
          },
        },
        Connexion: {
          type: "object",
          required: ["email", "motDePasse"],
          properties: {
            email: { type: "string", example: "a.morel@mail.example" },
            motDePasse: { type: "string", example: "Voyage-2026!" },
          },
        },
        Profil: {
          type: "object",
          properties: {
            id: { type: "integer" },
            email: { type: "string" },
            nom: { type: "string" },
            prenom: { type: "string" },
            telephone: { type: "string", nullable: true },
          },
        },
        ReservationSaisie: {
          type: "object",
          required: ["chambreId", "dateArrivee", "dateDepart", "nbPersonnes"],
          properties: {
            chambreId: { type: "integer", example: 9 },
            dateArrivee: { type: "string", format: "date", example: "2027-03-01" },
            dateDepart: { type: "string", format: "date", example: "2027-03-03" },
            nbPersonnes: { type: "integer", example: 2 },
            demandeSpeciale: { type: "string", example: "Chambre calme si possible." },
          },
        },
        Reservation: {
          type: "object",
          properties: {
            id: { type: "integer" },
            chambreId: { type: "integer" },
            voyageurId: { type: "integer" },
            dateArrivee: { type: "string", format: "date-time" },
            dateDepart: { type: "string", format: "date-time" },
            nbPersonnes: { type: "integer" },
            demandeSpeciale: { type: "string", nullable: true },
            statut: { type: "string", enum: ["en_attente", "confirmee", "refusee", "annulee"] },
          },
        },
      },
      responses: {
        E400: reponseErreur("Corps ou critère invalide (détail dans erreurs)"),
        E401: reponseErreur("Jeton absent ou invalide"),
        E403: reponseErreur("Rôle ou propriétaire incorrect"),
        E404: reponseErreur("Ressource introuvable"),
        E409: reponseErreur("Conflit avec l'état actuel"),
      },
    },
  },
  // swagger-jsdoc lit les blocs @openapi de ces fichiers (chemin en / même sous Windows)
  apis: [path.join(import.meta.dirname, "app.js"), path.join(import.meta.dirname, "routes", "*.js")].map((p) =>
    p.replaceAll("\\", "/"),
  ),
});
