// src/routes/hotels.js : branché sous /hotels (lectures publiques)
import { Router } from "express";
import prisma from "../prisma.js";
import { lireId } from "../middlewares.js";

const router = Router();

/**
 * @openapi
 * /hotels:
 *   get:
 *     tags: [Hôtels]
 *     summary: Liste des trois hôtels
 *     responses:
 *       200: { description: Tableau d'hôtels, content: { application/json: { schema: { type: array, items: { $ref: '#/components/schemas/Hotel' } } } } }
 */
router.get("/", async (req, res) => {
  res.json(await prisma.hotel.findMany());
});

/**
 * @openapi
 * /hotels/{id}:
 *   get:
 *     tags: [Hôtels]
 *     summary: Fiche d'un hôtel
 *     parameters: [{ in: path, name: id, required: true, schema: { type: integer } }]
 *     responses:
 *       200: { description: L'hôtel, content: { application/json: { schema: { $ref: '#/components/schemas/Hotel' } } } }
 *       404: { $ref: '#/components/responses/E404' }
 */
router.get("/:id", async (req, res) => {
  const id = lireId(req.params.id);
  const hotel = id ? await prisma.hotel.findUnique({ where: { id } }) : null;
  if (!hotel) return res.status(404).json({ erreur: "Hôtel introuvable" });
  res.json(hotel);
});

/**
 * @openapi
 * /hotels/{id}/chambres:
 *   get:
 *     tags: [Hôtels]
 *     summary: Chambres d'un hôtel
 *     parameters: [{ in: path, name: id, required: true, schema: { type: integer } }]
 *     responses:
 *       200: { description: Tableau de chambres, content: { application/json: { schema: { type: array, items: { $ref: '#/components/schemas/Chambre' } } } } }
 *       404: { $ref: '#/components/responses/E404' }
 */
router.get("/:id/chambres", async (req, res) => {
  const id = lireId(req.params.id);
  const hotel = id ? await prisma.hotel.findUnique({ where: { id } }) : null;
  // un hôtel qui n'existe pas rend 404, pas un tableau vide
  if (!hotel) return res.status(404).json({ erreur: "Hôtel introuvable" });
  res.json(await prisma.chambre.findMany({ where: { hotelId: id }, include: { hotel: true } }));
});

export default router;
