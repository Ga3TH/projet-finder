// src/routes/voyageurs.js : branché sous /voyageurs
import { Router } from "express";
import prisma from "../prisma.js";
import { authRequis, exigeRole, valider } from "../middlewares.js";
import { schemaModifProfil } from "../schemas.js";

const router = Router();

// Liste blanche des champs rendus : ni le mot de passe ni le rôle
const champsProfil = { id: true, email: true, nom: true, prenom: true, telephone: true };

/**
 * @openapi
 * /voyageurs/me:
 *   get:
 *     tags: [Voyageurs]
 *     summary: Mon profil voyageur
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Le profil, content: { application/json: { schema: { $ref: '#/components/schemas/Profil' } } } }
 *       401: { $ref: '#/components/responses/E401' }
 *       403: { $ref: '#/components/responses/E403' }
 *   patch:
 *     tags: [Voyageurs]
 *     summary: Modifier mon profil (rectification RGPD)
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       content:
 *         application/json:
 *           schema: { type: object, properties: { nom: { type: string }, prenom: { type: string }, telephone: { type: string, example: "06 99 88 77 66" } } }
 *     responses:
 *       200: { description: Le profil modifié, content: { application/json: { schema: { $ref: '#/components/schemas/Profil' } } } }
 *       400: { $ref: '#/components/responses/E400' }
 *       401: { $ref: '#/components/responses/E401' }
 *       403: { $ref: '#/components/responses/E403' }
 */
// « me » n'est pas un id : c'est le jeton (req.user.userId) qui dit de quel voyageur il s'agit
router.get("/me", authRequis, exigeRole("voyageur"), async (req, res) => {
  res.json(await prisma.compte.findUnique({ where: { id: req.user.userId }, select: champsProfil }));
});

router.patch("/me", authRequis, exigeRole("voyageur"), valider(schemaModifProfil), async (req, res) => {
  res.json(await prisma.compte.update({ where: { id: req.user.userId }, data: req.body, select: champsProfil }));
});

export default router;
