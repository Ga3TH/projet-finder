// src/routes/chambres.js : branché sous /chambres
// Lectures publiques (recherche, détail) ; écritures réservées à l'hôtelier, sur SON hôtel.
import { Router } from "express";
import prisma from "../prisma.js";
import { authRequis, exigeRole, lireId, valider } from "../middlewares.js";
import { schemaChambre, schemaModifChambre, schemaRecherche } from "../schemas.js";

const router = Router();

/**
 * @openapi
 * /chambres:
 *   get:
 *     tags: [Chambres]
 *     summary: Recherche publique des chambres (critères tous optionnels et combinables)
 *     parameters:
 *       - { in: query, name: hotel, schema: { type: integer }, description: Identifiant de l'hôtel }
 *       - { in: query, name: date_debut, schema: { type: string, format: date }, description: Arrivée (avec date_fin) }
 *       - { in: query, name: date_fin, schema: { type: string, format: date }, description: Départ (avec date_debut) }
 *       - { in: query, name: capacite, schema: { type: integer }, description: Nombre de personnes au moins }
 *       - { in: query, name: prix_max, schema: { type: integer }, description: Prix par nuit maximum }
 *       - { in: query, name: categorie, schema: { type: string, enum: [simple, double, familiale, suite] } }
 *     responses:
 *       200: { description: Tableau de chambres (éventuellement vide), content: { application/json: { schema: { type: array, items: { $ref: '#/components/schemas/Chambre' } } } } }
 *       400: { $ref: '#/components/responses/E400' }
 *   post:
 *     tags: [Chambres]
 *     summary: Créer une chambre dans son hôtel (hôtelier)
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content: { application/json: { schema: { $ref: '#/components/schemas/ChambreSaisie' } } }
 *     responses:
 *       201: { description: La chambre créée, content: { application/json: { schema: { $ref: '#/components/schemas/Chambre' } } } }
 *       400: { $ref: '#/components/responses/E400' }
 *       401: { $ref: '#/components/responses/E401' }
 *       403: { $ref: '#/components/responses/E403' }
 */
router.get("/", async (req, res) => {
  // Les critères se valident comme un corps, mais ils arrivent dans req.query
  const resultat = schemaRecherche.safeParse(req.query);
  if (!resultat.success) {
    return res.status(400).json({ erreur: "Critère de recherche invalide", erreurs: resultat.error.issues });
  }
  const { hotel, capacite, prix_max, categorie, date_debut, date_fin } = resultat.data;

  // Filtre vide = toutes les chambres ; chaque critère fourni ajoute une condition
  const filtre = {};
  if (hotel) filtre.hotelId = hotel;
  if (capacite) filtre.capacite = { gte: capacite }; // « pour 2 personnes » accepte une chambre de 4
  if (prix_max) filtre.prixNuit = { lte: prix_max };
  if (categorie) filtre.categorie = categorie;
  if (date_debut) {
    // Écarte la chambre si une réservation CONFIRMÉE chevauche la période :
    // elle commence avant notre départ ET finit après notre arrivée (le jour de départ reste libre)
    filtre.reservations = {
      none: {
        statut: "confirmee",
        dateArrivee: { lt: new Date(date_fin) },
        dateDepart: { gt: new Date(date_debut) },
      },
    };
  }

  res.json(await prisma.chambre.findMany({ where: filtre, include: { hotel: true } }));
});

/**
 * @openapi
 * /chambres/{id}:
 *   get:
 *     tags: [Chambres]
 *     summary: Détail d'une chambre
 *     parameters: [{ in: path, name: id, required: true, schema: { type: integer } }]
 *     responses:
 *       200: { description: La chambre et son hôtel, content: { application/json: { schema: { $ref: '#/components/schemas/Chambre' } } } }
 *       404: { $ref: '#/components/responses/E404' }
 *   patch:
 *     tags: [Chambres]
 *     summary: Modifier une chambre de son hôtel (hôtelier propriétaire)
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ in: path, name: id, required: true, schema: { type: integer } }]
 *     requestBody:
 *       content: { application/json: { schema: { $ref: '#/components/schemas/ChambreSaisie' } } }
 *     responses:
 *       200: { description: La chambre modifiée, content: { application/json: { schema: { $ref: '#/components/schemas/Chambre' } } } }
 *       400: { $ref: '#/components/responses/E400' }
 *       401: { $ref: '#/components/responses/E401' }
 *       403: { $ref: '#/components/responses/E403' }
 *       404: { $ref: '#/components/responses/E404' }
 *   delete:
 *     tags: [Chambres]
 *     summary: Retirer une chambre de son hôtel (hôtelier propriétaire)
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ in: path, name: id, required: true, schema: { type: integer } }]
 *     responses:
 *       204: { description: Chambre retirée }
 *       401: { $ref: '#/components/responses/E401' }
 *       403: { $ref: '#/components/responses/E403' }
 *       404: { $ref: '#/components/responses/E404' }
 *       409: { $ref: '#/components/responses/E409' }
 */
router.get("/:id", async (req, res) => {
  const id = lireId(req.params.id);
  const chambre = id ? await prisma.chambre.findUnique({ where: { id }, include: { hotel: true } }) : null;
  if (!chambre) return res.status(404).json({ erreur: "Chambre introuvable" });
  res.json(chambre);
});

router.post("/", authRequis, exigeRole("hotelier"), valider(schemaChambre), async (req, res) => {
  // L'hôtel vient du jeton, jamais du corps : un hôtelier ne crée que chez lui
  const chambre = await prisma.chambre.create({
    data: { description: "", ...req.body, hotelId: req.user.hotelId },
  });
  res.status(201).json(chambre);
});

router.patch("/:id", authRequis, exigeRole("hotelier"), valider(schemaModifChambre), async (req, res) => {
  const id = lireId(req.params.id);
  const chambre = id ? await prisma.chambre.findUnique({ where: { id } }) : null;
  // P4a : exister (404), puis P4b : appartenir à l'hôtel du jeton (403)
  if (!chambre) return res.status(404).json({ erreur: "Chambre introuvable" });
  if (chambre.hotelId !== req.user.hotelId) {
    return res.status(403).json({ erreur: "Cette chambre n'est pas dans votre hôtel" });
  }
  res.json(await prisma.chambre.update({ where: { id }, data: req.body }));
});

router.delete("/:id", authRequis, exigeRole("hotelier"), async (req, res) => {
  const id = lireId(req.params.id);
  const chambre = id ? await prisma.chambre.findUnique({ where: { id } }) : null;
  if (!chambre) return res.status(404).json({ erreur: "Chambre introuvable" });
  if (chambre.hotelId !== req.user.hotelId) {
    return res.status(403).json({ erreur: "Cette chambre n'est pas dans votre hôtel" });
  }
  // Une réservation n'est jamais effacée : une chambre qui en a ne peut donc pas l'être non plus
  if (await prisma.reservation.count({ where: { chambreId: id } })) {
    return res.status(409).json({ erreur: "Cette chambre a des réservations : masquez-la plutôt" });
  }
  await prisma.chambre.delete({ where: { id } });
  res.status(204).end();
});

export default router;
