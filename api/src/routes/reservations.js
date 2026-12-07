// src/routes/reservations.js : branché sous /reservations
// Cycle de vie : en_attente -> confirmee ou refusee (hôtelier) ; en_attente ou confirmee -> annulee (voyageur).
// Une réservation n'est jamais supprimée : l'annulation change son statut.
import { Router } from "express";
import prisma from "../prisma.js";
import { authRequis, exigeRole, lireId, valider } from "../middlewares.js";
import { schemaModifReservation, schemaReservation } from "../schemas.js";

const router = Router();

// Chaque clé est un statut actuel, sa valeur la liste des statuts vers lesquels on peut aller
const TRANSITIONS_AUTORISEES = {
  en_attente: ["confirmee", "refusee", "annulee"],
  confirmee: ["annulee"],
  refusee: [],
  annulee: [],
};

function transitionValide(statutActuel, statutVoulu) {
  return (TRANSITIONS_AUTORISEES[statutActuel] || []).includes(statutVoulu);
}

// La réponse porte aussi la chambre et son hôtel : l'écran n'a pas à les redemander
const avecChambre = { chambre: { include: { hotel: true } } };

/**
 * @openapi
 * /reservations:
 *   post:
 *     tags: [Réservations]
 *     summary: Réserver une chambre (voyageur) ; la réservation naît en_attente
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content: { application/json: { schema: { $ref: '#/components/schemas/ReservationSaisie' } } }
 *     responses:
 *       201: { description: Réservation créée, content: { application/json: { schema: { $ref: '#/components/schemas/Reservation' } } } }
 *       400: { $ref: '#/components/responses/E400' }
 *       401: { $ref: '#/components/responses/E401' }
 *       403: { $ref: '#/components/responses/E403' }
 *       404: { $ref: '#/components/responses/E404' }
 */
router.post("/", authRequis, exigeRole("voyageur"), valider(schemaReservation), async (req, res) => {
  const { chambreId, dateArrivee, dateDepart, nbPersonnes, demandeSpeciale } = req.body;

  // La capacité, la chambre fermée et le chevauchement seront refusés par la base au sprint 3 (triggers)
  if (!(await prisma.chambre.findUnique({ where: { id: chambreId } }))) {
    return res.status(404).json({ erreur: "Chambre introuvable" });
  }

  // Le voyageur vient du jeton, jamais du corps
  const reservation = await prisma.reservation.create({
    data: { chambreId, voyageurId: req.user.userId, dateArrivee: new Date(dateArrivee), dateDepart: new Date(dateDepart), nbPersonnes, demandeSpeciale },
  });
  res.status(201).json(reservation);
});

/**
 * @openapi
 * /reservations/mine:
 *   get:
 *     tags: [Réservations]
 *     summary: Mes réservations (voyageur), annulées comprises
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Tableau de réservations, content: { application/json: { schema: { type: array, items: { $ref: '#/components/schemas/Reservation' } } } } }
 *       401: { $ref: '#/components/responses/E401' }
 *       403: { $ref: '#/components/responses/E403' }
 */
router.get("/mine", authRequis, exigeRole("voyageur"), async (req, res) => {
  res.json(
    await prisma.reservation.findMany({
      where: { voyageurId: req.user.userId },
      include: avecChambre,
      orderBy: { dateArrivee: "asc" },
    }),
  );
});

/**
 * @openapi
 * /reservations/received:
 *   get:
 *     tags: [Réservations]
 *     summary: Réservations reçues par SON hôtel (hôtelier)
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Tableau de réservations avec le voyageur, content: { application/json: { schema: { type: array, items: { $ref: '#/components/schemas/Reservation' } } } } }
 *       401: { $ref: '#/components/responses/E401' }
 *       403: { $ref: '#/components/responses/E403' }
 */
router.get("/received", authRequis, exigeRole("hotelier"), async (req, res) => {
  res.json(
    await prisma.reservation.findMany({
      // la réservation ne porte pas l'hôtel : le filtre se lit sur la chambre liée
      where: { chambre: { hotelId: req.user.hotelId } },
      include: { ...avecChambre, voyageur: { select: { nom: true, prenom: true, email: true } } },
      orderBy: { dateArrivee: "asc" },
    }),
  );
});

/**
 * @openapi
 * /reservations/{id}:
 *   patch:
 *     tags: [Réservations]
 *     summary: Confirmer ou refuser une réservation de son hôtel (hôtelier)
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ in: path, name: id, required: true, schema: { type: integer } }]
 *     requestBody:
 *       required: true
 *       content: { application/json: { schema: { type: object, required: [statut], properties: { statut: { type: string, enum: [confirmee, refusee] } } } } }
 *     responses:
 *       200: { description: Réservation mise à jour, content: { application/json: { schema: { $ref: '#/components/schemas/Reservation' } } } }
 *       400: { $ref: '#/components/responses/E400' }
 *       401: { $ref: '#/components/responses/E401' }
 *       403: { $ref: '#/components/responses/E403' }
 *       404: { $ref: '#/components/responses/E404' }
 *       409: { $ref: '#/components/responses/E409' }
 *   delete:
 *     tags: [Réservations]
 *     summary: Annuler sa réservation (voyageur) ; elle reste en base au statut annulee
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ in: path, name: id, required: true, schema: { type: integer } }]
 *     responses:
 *       200: { description: Réservation annulée, content: { application/json: { schema: { $ref: '#/components/schemas/Reservation' } } } }
 *       401: { $ref: '#/components/responses/E401' }
 *       403: { $ref: '#/components/responses/E403' }
 *       404: { $ref: '#/components/responses/E404' }
 *       409: { $ref: '#/components/responses/E409' }
 */
router.patch("/:id", authRequis, exigeRole("hotelier"), valider(schemaModifReservation), async (req, res) => {
  const id = lireId(req.params.id);
  const reservation = id ? await prisma.reservation.findUnique({ where: { id }, include: { chambre: true } }) : null;
  const { statut } = req.body;

  // Ordre des refus : exister (404), appartenir (403), puis avoir le droit de passer à ce statut (409)
  if (!reservation) return res.status(404).json({ erreur: "Réservation introuvable" });
  if (reservation.chambre.hotelId !== req.user.hotelId) {
    return res.status(403).json({ erreur: "Cette réservation ne concerne pas votre hôtel" });
  }
  if (!transitionValide(reservation.statut, statut)) {
    return res.status(409).json({ erreur: `Passage de ${reservation.statut} à ${statut} interdit` });
  }

  res.json(await prisma.reservation.update({ where: { id }, data: { statut } }));
});

router.delete("/:id", authRequis, exigeRole("voyageur"), async (req, res) => {
  const id = lireId(req.params.id);
  const reservation = id ? await prisma.reservation.findUnique({ where: { id } }) : null;

  if (!reservation) return res.status(404).json({ erreur: "Réservation introuvable" });
  if (reservation.voyageurId !== req.user.userId) {
    return res.status(403).json({ erreur: "Cette réservation n'est pas la vôtre" });
  }
  if (!transitionValide(reservation.statut, "annulee")) {
    return res.status(409).json({ erreur: `Une réservation ${reservation.statut} ne peut plus être annulée` });
  }

  // update et non delete : la trace reste en base
  res.json(await prisma.reservation.update({ where: { id }, data: { statut: "annulee" } }));
});

export default router;
