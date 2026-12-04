import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { Router } from "express";
import prisma from "../prisma.js";
import { JWT_SECRET, authentifier, exigeRole, validerSchema } from "../middlewares.js";
import {
  schemaLogin,
  schemaRegister,
  schemaUpdateVoyageur,
} from "../schemas.js";

const router = Router();

/**
 * @openapi
 * /auth/register:
 *   post:
 *     tags: [Authentification]
 *     summary: Créer un compte
 *     description: Crée toujours un compte voyageur ; un rôle envoyé dans le corps est ignoré.
 *     operationId: inscrireCompte
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Inscription'
 *     responses:
 *       '201':
 *         description: Compte créé ; le mot de passe n'est pas renvoyé.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ReponseInscription'
 *       '400':
 *         $ref: '#/components/responses/Erreur400'
 *       '409':
 *         description: Cette adresse e-mail est déjà utilisée.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Erreur'
 */
router.post("/auth/register", validerSchema(schemaRegister), async (req, res) => {
  // Le rôle et l'hôtel ne sont JAMAIS lus dans le corps :
  // une inscription crée toujours un voyageur (un hôtelier n'est créé que par le seed).
  const { email, motDePasse, nom, prenom, telephone } = req.body;
  const emailFinal = String(email ?? "").trim().toLowerCase();

  const compteExistant = await prisma.comptes.findUnique({
    where: { email: emailFinal },
  });

  if (compteExistant) {
    return res.status(409).json({ erreur: "Cet email est déjà utilisé" });
  }

  const compte = await prisma.comptes.create({
    data: {
      email: emailFinal,
      motDePasse: await bcrypt.hash(motDePasse, 10),
      nom: nom ?? "",
      prenom: prenom ?? "",
      role: "voyageur",
      hotelId: null,
      telephone: telephone ?? null,
    },
  });

  return res.status(201).json({
    message: "Compte créé",
    compte: {
      id: compte.id,
      email: compte.email,
      role: compte.role,
      hotelId: compte.hotelId,
    },
  });
});

/**
 * @openapi
 * /auth/login:
 *   post:
 *     tags: [Authentification]
 *     summary: Se connecter et obtenir un JWT
 *     operationId: connecterCompte
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Connexion'
 *     responses:
 *       '200':
 *         description: Connexion réussie ; le jeton est valable 24 heures.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ReponseConnexion'
 *       '400':
 *         $ref: '#/components/responses/Erreur400'
 *       '401':
 *         $ref: '#/components/responses/Erreur401'
 */
router.post("/auth/login", validerSchema(schemaLogin), async (req, res) => {
  const { email, motDePasse } = req.body;
  const emailFinal = String(email ?? "").trim().toLowerCase();

  const compte = await prisma.comptes.findUnique({
    where: { email: emailFinal },
  });

  if (!compte) {
    return res.status(401).json({ erreur: "Identifiants invalides" });
  }

  const motDePasseValide = await bcrypt.compare(motDePasse, compte.motDePasse);

  if (!motDePasseValide) {
    return res.status(401).json({ erreur: "Identifiants invalides" });
  }

  const token = jwt.sign(
    {
      id: compte.id,
      email: compte.email,
      role: compte.role,
      hotelId: compte.hotelId,
    },
    JWT_SECRET,
    { expiresIn: "24h" },
  );

  return res.json({
    token,
    compte: {
      id: compte.id,
      email: compte.email,
      role: compte.role,
      hotelId: compte.hotelId,
    },
  });
});

/**
 * @openapi
 * /auth/logout:
 *   post:
 *     tags: [Authentification]
 *     summary: Terminer la session côté client
 *     description: Le JWT reste valide jusqu'à son expiration ; le client doit l'oublier.
 *     operationId: deconnecterCompte
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '204':
 *         description: Déconnexion acceptée.
 *       '401':
 *         $ref: '#/components/responses/Erreur401'
 */
router.post("/auth/logout", authentifier, (req, res) => res.status(204).end());

/**
 * @openapi
 * /me:
 *   get:
 *     tags: [Profil]
 *     summary: Consulter le compte connecté
 *     operationId: obtenirMonCompte
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200':
 *         description: Profil du compte connecté.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Profil'
 *       '401':
 *         $ref: '#/components/responses/Erreur401'
 *       '404':
 *         $ref: '#/components/responses/Erreur404'
 */
router.get("/me", authentifier, async (req, res) => {
  const compte = await prisma.comptes.findUnique({
    where: { id: Number(req.user.id) },
  });

  if (!compte) {
    return res.status(404).json({ erreur: "Compte introuvable" });
  }

  return res.json({
    id: compte.id,
    email: compte.email,
    role: compte.role,
    nom: compte.nom,
    prenom: compte.prenom,
    telephone: compte.telephone,
  });
});

/**
 * @openapi
 * /voyageurs/me:
 *   get:
 *     tags: [Voyageurs]
 *     summary: Consulter son profil voyageur
 *     operationId: obtenirProfilVoyageur
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200':
 *         description: Profil du voyageur connecté.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Profil'
 *       '401':
 *         $ref: '#/components/responses/Erreur401'
 *       '403':
 *         $ref: '#/components/responses/Erreur403'
 *       '404':
 *         $ref: '#/components/responses/Erreur404'
 */
router.get("/voyageurs/me", authentifier, exigeRole("voyageur"), async (req, res) => {
  const compte = await prisma.comptes.findUnique({
    where: { id: Number(req.user.id) },
  });

  if (!compte) {
    return res.status(404).json({ erreur: "Compte introuvable" });
  }

  return res.json({
    id: compte.id,
    email: compte.email,
    role: compte.role,
    nom: compte.nom,
    prenom: compte.prenom,
    telephone: compte.telephone,
  });
});

/**
 * @openapi
 * /voyageurs/me:
 *   patch:
 *     tags: [Voyageurs]
 *     summary: Modifier son profil voyageur
 *     operationId: modifierProfilVoyageur
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ModificationProfilVoyageur'
 *     responses:
 *       '200':
 *         description: Profil mis à jour.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Profil'
 *       '400':
 *         $ref: '#/components/responses/Erreur400'
 *       '401':
 *         $ref: '#/components/responses/Erreur401'
 *       '403':
 *         $ref: '#/components/responses/Erreur403'
 */
router.patch(
  "/voyageurs/me",
  authentifier,
  exigeRole("voyageur"),
  validerSchema(schemaUpdateVoyageur),
  async (req, res) => {
    const { telephone, nom, prenom } = req.body;

    const compte = await prisma.comptes.update({
      where: { id: Number(req.user.id) },
      data: {
        ...(telephone ? { telephone: String(telephone) } : {}),
        ...(nom ? { nom: String(nom) } : {}),
        ...(prenom ? { prenom: String(prenom) } : {}),
      },
    });

    return res.json({
      id: compte.id,
      email: compte.email,
      role: compte.role,
      nom: compte.nom,
      prenom: compte.prenom,
      telephone: compte.telephone,
    });
  },
);

export default router;
