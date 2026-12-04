import { Router } from "express";
import prisma from "../prisma.js";
import { lireId } from "../middlewares.js";

const router = Router();
const categoriesAutorisees = new Set(["simple", "double", "familiale", "suite"]);

// 400 avec le même format que validerSchema : { erreur, erreurs: [...] }
function erreurCritere(res, champ, message) {
  return res.status(400).json({ erreur: message, erreurs: [{ path: [champ], message }] });
}

function lireDateISO(valeur) {
  if (typeof valeur !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(valeur)) {
    return null;
  }

  const date = new Date(`${valeur}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === valeur
    ? date
    : null;
}

function lireEntierPositif(valeur, minimum = 0) {
  if (typeof valeur !== "string" || !/^\d+$/.test(valeur)) {
    return null;
  }

  const nombre = Number(valeur);
  return Number.isSafeInteger(nombre) && nombre >= minimum
    ? nombre
    : null;
}

/**
 * @openapi
 * /hotels:
 *   get:
 *     tags: [Hôtels]
 *     summary: Lister les hôtels
 *     operationId: listerHotels
 *     responses:
 *       '200':
 *         description: Liste des hôtels.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Hotel'
 */
router.get("/hotels", async (req, res) => {
  const hotels = await prisma.hotels.findMany();
  res.json(hotels);
});

/**
 * @openapi
 * /hotels/{id}:
 *   get:
 *     tags: [Hôtels]
 *     summary: Consulter la fiche d'un hôtel
 *     operationId: obtenirHotel
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: Identifiant numérique de l'hôtel.
 *         schema:
 *           type: integer
 *           minimum: 1
 *     responses:
 *       '200':
 *         description: Fiche de l'hôtel.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Hotel'
 *       '400':
 *         $ref: '#/components/responses/Erreur400'
 *       '404':
 *         $ref: '#/components/responses/Erreur404'
 */
router.get("/hotels/:id", async (req, res) => {
  const id = lireId(req.params.id);

  if (!id) {
    return res.status(404).json({ erreur: "Hôtel introuvable" });
  }

  const hotel = await prisma.hotels.findUnique({ where: { id } });

  if (!hotel) {
    return res.status(404).json({ erreur: "Hôtel introuvable" });
  }

  return res.json(hotel);
});

/**
 * @openapi
 * /hotels/{id}/chambres:
 *   get:
 *     tags: [Hôtels, Chambres]
 *     summary: Lister les chambres d'un hôtel
 *     operationId: listerChambresHotel
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: Identifiant numérique de l'hôtel.
 *         schema:
 *           type: integer
 *           minimum: 1
 *     responses:
 *       '200':
 *         description: Liste des chambres de l'hôtel.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Chambre'
 *       '404':
 *         $ref: '#/components/responses/Erreur404'
 */
router.get("/hotels/:id/chambres", async (req, res) => {
  const id = lireId(req.params.id);

  if (!id) {
    return res.status(404).json({ erreur: "Hôtel introuvable" });
  }

  const hotel = await prisma.hotels.findUnique({ where: { id } });

  if (!hotel) {
    return res.status(404).json({ erreur: "Hôtel introuvable" });
  }

  const chambres = await prisma.chambres.findMany({
    where: { hotelId: id },
    include: { hotel: true },
  });
  return res.json(chambres);
});

/**
 * @openapi
 * /chambres/{id}:
 *   get:
 *     tags: [Chambres]
 *     summary: Consulter une chambre
 *     operationId: obtenirChambre
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: Identifiant numérique de la chambre.
 *         schema:
 *           type: integer
 *           minimum: 1
 *     responses:
 *       '200':
 *         description: Fiche de la chambre.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Chambre'
 *       '400':
 *         $ref: '#/components/responses/Erreur400'
 *       '404':
 *         $ref: '#/components/responses/Erreur404'
 */
router.get("/chambres/:id", async (req, res) => {
  const id = lireId(req.params.id);

  if (!id) {
    return res.status(404).json({ erreur: "Chambre introuvable" });
  }

  const chambre = await prisma.chambres.findUnique({
    where: { id },
    include: { hotel: true },
  });

  if (!chambre) {
    return res.status(404).json({ erreur: "Chambre introuvable" });
  }

  return res.json(chambre);
});

/**
 * @openapi
 * /chambres:
 *   get:
 *     tags: [Chambres]
 *     summary: Rechercher des chambres disponibles
 *     description: >-
 *       Tous les critères sont facultatifs. Le filtre de dates est appliqué
 *       lorsque date_debut et date_fin sont tous deux fournis. Le paramètre
 *       prix_max est le nom recommandé ; prixmax reste accepté pour compatibilité.
 *     operationId: rechercherChambres
 *     parameters:
 *       - name: hotel
 *         in: query
 *         required: false
 *         description: Identifiant numérique de l'hôtel ou partie de son nom.
 *         schema:
 *           type: string
 *         example: Amor
 *       - name: date_debut
 *         in: query
 *         required: false
 *         description: Date d'arrivée au format YYYY-MM-DD, à fournir avec date_fin.
 *         schema:
 *           type: string
 *           format: date
 *       - name: date_fin
 *         in: query
 *         required: false
 *         description: Date de départ au format YYYY-MM-DD, à fournir avec date_debut.
 *         schema:
 *           type: string
 *           format: date
 *       - name: capacite
 *         in: query
 *         required: false
 *         description: Capacité minimale requise.
 *         schema:
 *           type: integer
 *           minimum: 1
 *       - name: prix_max
 *         in: query
 *         required: false
 *         description: Prix maximal par nuit. L'ancien nom prixmax est également accepté.
 *         schema:
 *           type: integer
 *           minimum: 0
 *       - name: categorie
 *         in: query
 *         required: false
 *         description: Catégorie de chambre (recherche partielle).
 *         schema:
 *           type: string
 *     responses:
 *       '200':
 *         description: Chambres correspondant aux filtres, avec leur hôtel associé.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 allOf:
 *                   - $ref: '#/components/schemas/Chambre'
 *                   - type: object
 *                     properties:
 *                       hotel:
 *                         $ref: '#/components/schemas/Hotel'
 *       '400':
 *         $ref: '#/components/responses/Erreur400'
 */
router.get("/chambres", async (req, res) => {
  const { hotel, categorie, capacite, date_debut, date_fin } = req.query;
  const prixMaximal = req.query.prix_max ?? req.query.prixmax;
  const filtre = {};

  if (Boolean(date_debut) !== Boolean(date_fin)) {
    return erreurCritere(res, "date_fin", "date_debut et date_fin doivent être fournis ensemble");
  }

  if (hotel) {
    if (typeof hotel !== "string") {
      return res.status(400).json({ erreur: "Hôtel invalide" });
    }
    if (/^\d+$/.test(hotel)) {
      filtre.hotelId = lireId(hotel) ?? 0; // id hors limites : aucun résultat
    } else {
      filtre.hotel = { nom: { contains: String(hotel) } };
    }
  }

  if (prixMaximal) {
    const prix = lireEntierPositif(prixMaximal);
    if (prix === null) {
      return erreurCritere(res, "prix_max", "prix_max doit être un entier positif");
    }
    filtre.prixNuit = { lte: prix };
  }

  if (categorie) {
    if (
      typeof categorie !== "string" ||
      !categoriesAutorisees.has(categorie.toLocaleLowerCase())
    ) {
      const message = "Catégorie invalide (simple, double, familiale ou suite)";
      return erreurCritere(res, "categorie", message);
    }
    filtre.categorie = categorie.toLowerCase();
  }

  if (capacite) {
    const nombrePersonnes = lireEntierPositif(capacite, 1);
    if (nombrePersonnes === null) {
      return erreurCritere(res, "capacite", "capacite doit être un entier positif");
    }
    filtre.capacite = { gte: nombrePersonnes };
  }

  if (date_debut && date_fin) {
    const debut = lireDateISO(date_debut);
    const fin = lireDateISO(date_fin);

    if (!debut || !fin) {
      return erreurCritere(res, "date_debut", "Dates invalides");
    }

    if (debut >= fin) {
      return erreurCritere(res, "date_fin", "date_debut doit être strictement avant date_fin");
    }

    filtre.reservations = {
      none: {
        statut: { equals: "confirmee" },
        dateDebut: { lt: fin },
        dateFin: { gt: debut },
      },
    };
  }

  const chambres = await prisma.chambres.findMany({
    where: filtre,
    include: { hotel: true },
  });

  return res.json(chambres);
});

export default router;
