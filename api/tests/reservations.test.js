// tests/reservations.test.js : le cycle de vie d'une réservation (3 tests)
import { afterAll, describe, expect, it } from "vitest";
import prisma from "../src/prisma.js";
import { app, request, jetonDe, AUTRE_VOYAGEUR, HOTELIER_AMOR, HOTELIERE_BYZANCE, VOYAGEUSE } from "./outils.js";

// Une période loin des réservations du kit, sur la chambre 2 (102 de l'Amor, une place)
const NOUVELLE = { chambreId: 2, dateArrivee: "2027-03-01", dateDepart: "2027-03-03", nbPersonnes: 1 };
const idsCrees = [];

afterAll(async () => {
  // le test ne touche qu'à ce qu'il a créé, et l'efface ensuite
  await prisma.reservation.deleteMany({ where: { id: { in: idsCrees } } });
  await prisma.$disconnect();
});

describe("réservations", () => {
  it("TA-005 à TA-007 : réservée en_attente, reçue par l'hôtelier, confirmée, puis annulée sans être effacée", async () => {
    const voyageuse = { Authorization: `Bearer ${await jetonDe(...VOYAGEUSE)}` };
    const hotelier = { Authorization: `Bearer ${await jetonDe(...HOTELIER_AMOR)}` };

    const creee = await request(app).post("/reservations").set(voyageuse).send(NOUVELLE);
    expect(creee.status).toBe(201);
    expect(creee.body.statut).toBe("en_attente");
    idsCrees.push(creee.body.id);

    const recues = await request(app).get("/reservations/received").set(hotelier);
    expect(recues.body.map((r) => r.id)).toContain(creee.body.id);

    const confirmee = await request(app).patch(`/reservations/${creee.body.id}`).set(hotelier).send({ statut: "confirmee" });
    expect(confirmee.body.statut).toBe("confirmee");

    const annulee = await request(app).delete(`/reservations/${creee.body.id}`).set(voyageuse);
    expect(annulee.body.statut).toBe("annulee");

    const miennes = await request(app).get("/reservations/mine").set(voyageuse);
    expect(miennes.body.find((r) => r.id === creee.body.id).statut).toBe("annulee");
  });

  it("TA-009 : chacun ne voit et ne modifie que ce qui est à lui (403), et un hôtelier ne réserve pas", async () => {
    const byzance = { Authorization: `Bearer ${await jetonDe(...HOTELIERE_BYZANCE)}` };

    const recues = await request(app).get("/reservations/received").set(byzance);
    expect(recues.body.every((r) => r.chambre.hotelId === 2)).toBe(true);

    // la réservation 1 du kit (chambre de l'Amor, voyageuse 4)
    expect((await request(app).patch("/reservations/1").set(byzance).send({ statut: "refusee" })).status).toBe(403);

    const autre = { Authorization: `Bearer ${await jetonDe(...AUTRE_VOYAGEUR)}` };
    expect((await request(app).delete("/reservations/1").set(autre)).status).toBe(403);

    expect((await request(app).post("/reservations").set(byzance).send(NOUVELLE)).status).toBe(403);
  });

  it("refuse un corps sans dates (400), une réservation inconnue (404) et un passage de statut interdit (409)", async () => {
    const voyageuse = { Authorization: `Bearer ${await jetonDe(...VOYAGEUSE)}` };

    const sansDates = await request(app).post("/reservations").set(voyageuse).send({ chambreId: 2, nbPersonnes: 1 });
    expect(sansDates.status).toBe(400);
    expect(sansDates.body).toHaveProperty("erreurs");

    expect((await request(app).delete("/reservations/999999").set(voyageuse)).status).toBe(404);

    // la réservation 4 du kit est déjà annulee : on ne l'annule pas deux fois
    expect((await request(app).delete("/reservations/4").set(voyageuse)).status).toBe(409);
  });
});
