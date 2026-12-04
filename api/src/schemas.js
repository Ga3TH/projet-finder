import { z } from "zod";

export const schemaRegister = z
  .object({
    email: z.string().email(),
    // TA-003 : un mot de passe de moins de 8 caractères est refusé avec un message clair
    motDePasse: z.string().min(8, "Le mot de passe doit faire au moins 8 caractères"),
    nom: z.string().min(1).optional(),
    prenom: z.string().min(1).optional(),
    role: z.enum(["voyageur", "hotelier", "admin"]).optional(),
    hotelId: z.number().int().positive().optional(),
    telephone: z.string().optional(),
  })
  .strict();

export const schemaLogin = z
  .object({
    email: z.string().email(),
    motDePasse: z.string().min(1), // pas de règle de longueur : mauvais mdp = 401, pas 400
  })
  .strict();

export const schemaUpdateVoyageur = z
  .object({
    telephone: z.string().min(6).optional(),
    nom: z.string().min(1).optional(),
    prenom: z.string().min(1).optional(),
  })
  .partial()
  .strict();

export const schemaChambre = z
  .object({
    numero: z.number().int().positive(),
    categorie: z.enum(["simple", "double", "familiale", "suite"]),
    capacite: z.number().int().positive(),
    prixNuit: z.number().int().nonnegative(),
    description: z.string().optional(),
    disponible: z.boolean().optional(),
  })
  .strict();

export const schemaUpdateChambre = schemaChambre.partial().strict();

export const schemaReservation = z
  .object({
    chambreId: z.number().int().positive(),
    dateDebut: z.iso.date().refine((d) => Number(d.slice(0, 4)) <= 2100, "Année maximale : 2100"),
    dateFin: z.iso.date().refine((d) => Number(d.slice(0, 4)) <= 2100, "Année maximale : 2100"),
    nbPersonnes: z.number().int().positive(),
    demandeSpeciale: z.string().max(500).optional(),
  })
  .strict()
  .refine((r) => r.dateFin > r.dateDebut, {
    message: "dateFin doit être après dateDebut",
    path: ["dateFin"],
  });

export const schemaUpdateReservation = z
  .object({
    // l'hôtelier ne peut que confirmer ou refuser
    statut: z.enum(["confirmee", "refusee"]),
  })
  .strict();
