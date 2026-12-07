// src/schemas.js : un schéma Zod par corps de requête accepté par l'API, plus celui des critères de recherche.
// z.object retire les champs inconnus : un "role" envoyé à l'inscription est simplement ignoré.
import { z } from "zod";

export const CATEGORIES = ["simple", "double", "familiale", "suite"];

// Un entier qui tient dans une colonne INT de MySQL (au-delà, Prisma planterait en 500)
const entier = z.number().int().positive().max(2147483647);

export const schemaInscription = z.object({
  email: z.email().toLowerCase(),
  motDePasse: z.string().min(8, "Le mot de passe doit faire au moins 8 caractères"),
  nom: z.string().min(1),
  prenom: z.string().min(1),
  telephone: z.string().optional(),
});

export const schemaConnexion = z.object({
  email: z.email().toLowerCase(),
  motDePasse: z.string().min(1), // pas de longueur minimale ici : un mauvais mot de passe rend 401, pas 400
});

export const schemaModifProfil = z
  .object({
    nom: z.string().min(1),
    prenom: z.string().min(1),
    telephone: z.string().min(6),
  })
  .partial();

export const schemaChambre = z.object({
  numero: z.string().min(1),
  categorie: z.enum(CATEGORIES),
  capacite: z.number().int().min(1).max(10),
  prixNuit: z.number().int().positive(),
  description: z.string().optional(),
  disponible: z.boolean().optional(),
});

// partial() rend tous les champs optionnels : c'est la forme d'un PATCH
export const schemaModifChambre = schemaChambre.partial();

export const schemaReservation = z
  .object({
    chambreId: entier,
    dateArrivee: z.iso.date(),
    dateDepart: z.iso.date(),
    nbPersonnes: z.number().int().positive(),
    demandeSpeciale: z.string().max(500).optional(),
  })
  .refine((r) => r.dateDepart > r.dateArrivee, {
    message: "La date de départ doit être après la date d'arrivée",
    path: ["dateDepart"],
  });

// L'hôtelier confirme ou refuse, rien d'autre
export const schemaModifReservation = z.object({
  statut: z.enum(["confirmee", "refusee"]),
});

// Critères de GET /chambres : la query string ne livre que des chaînes, z.coerce les convertit
export const schemaRecherche = z
  .object({
    hotel: z.coerce.number().pipe(entier).optional(),
    capacite: z.coerce.number().pipe(entier).optional(),
    prix_max: z.coerce.number().pipe(entier).optional(),
    categorie: z.enum(CATEGORIES).optional(),
    date_debut: z.iso.date().optional(),
    date_fin: z.iso.date().optional(),
  })
  .refine((c) => Boolean(c.date_debut) === Boolean(c.date_fin), {
    message: "date_debut et date_fin vont ensemble",
    path: ["date_fin"],
  })
  .refine((c) => !c.date_debut || c.date_fin > c.date_debut, {
    message: "date_fin doit être après date_debut",
    path: ["date_fin"],
  });
