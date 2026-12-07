// src/routes/auth.js : branché sous /auth
import { Router } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import prisma from "../prisma.js";
import { JWT_SECRET, authRequis, valider } from "../middlewares.js";
import { schemaConnexion, schemaInscription } from "../schemas.js";

const router = Router();

/**
 * @openapi
 * /auth/register:
 *   post:
 *     tags: [Authentification]
 *     summary: Inscription d'un voyageur (compte actif aussitôt)
 *     description: Le rôle n'est jamais lu dans le corps ; une inscription crée toujours un voyageur.
 *     requestBody:
 *       required: true
 *       content: { application/json: { schema: { $ref: '#/components/schemas/Inscription' } } }
 *     responses:
 *       201: { description: Compte créé (sans mot de passe), content: { application/json: { schema: { $ref: '#/components/schemas/Profil' } } } }
 *       400: { $ref: '#/components/responses/E400' }
 *       409: { $ref: '#/components/responses/E409' }
 */
router.post("/register", valider(schemaInscription), async (req, res) => {
  const { email, motDePasse, nom, prenom, telephone } = req.body;

  if (await prisma.compte.findUnique({ where: { email } })) {
    return res.status(409).json({ erreur: "Cet email est déjà utilisé" });
  }

  const compte = await prisma.compte.create({
    data: { email, motDePasse: await bcrypt.hash(motDePasse, 10), nom, prenom, telephone, role: "voyageur" },
    select: { id: true, email: true, nom: true, prenom: true, telephone: true, role: true },
  });
  res.status(201).json(compte);
});

/**
 * @openapi
 * /auth/login:
 *   post:
 *     tags: [Authentification]
 *     summary: Connexion (rend un jeton JWT valable 24 h)
 *     requestBody:
 *       required: true
 *       content: { application/json: { schema: { $ref: '#/components/schemas/Connexion' } } }
 *     responses:
 *       200: { description: "{ token, compte }" }
 *       400: { $ref: '#/components/responses/E400' }
 *       401: { $ref: '#/components/responses/E401' }
 */
router.post("/login", valider(schemaConnexion), async (req, res) => {
  const { email, motDePasse } = req.body;
  const compte = await prisma.compte.findUnique({ where: { email } });

  // Un seul test, un seul message : on ne dit pas si l'email existe
  if (!compte || !(await bcrypt.compare(motDePasse, compte.motDePasse))) {
    return res.status(401).json({ erreur: "Identifiants invalides" });
  }

  // La charge utile porte ce que les routes doivent savoir sans relire la base
  const token = jwt.sign(
    { userId: compte.id, role: compte.role, hotelId: compte.hotelId },
    JWT_SECRET,
    { expiresIn: "24h" },
  );
  res.json({
    token,
    compte: { id: compte.id, nom: compte.nom, prenom: compte.prenom, role: compte.role, hotelId: compte.hotelId },
  });
});

/**
 * @openapi
 * /auth/logout:
 *   post:
 *     tags: [Authentification]
 *     summary: Déconnexion (le front oublie le jeton)
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       204: { description: Déconnecté }
 *       401: { $ref: '#/components/responses/E401' }
 */
// Un JWT ne se révoque pas côté serveur : la route existe pour le contrat
router.post("/logout", authRequis, (req, res) => res.status(204).end());

export default router;
