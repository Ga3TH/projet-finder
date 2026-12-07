// tests/chambres.test.js : lectures publiques, recherche et écritures de l'hôtelier (4 tests)
import { afterAll, describe, expect, it } from "vitest";
import prisma from "../src/prisma.js";
import { app, request, jetonDe, HOTELIER_AMOR, HOTELIERE_BYZANCE, VOYAGEUSE } from "./outils.js";

afterAll(() => prisma.$disconnect());

describe("chambres", () => {
  it("TA-010 : /health, les 3 hôtels et les 32 chambres ; 404 JSON sur un id inconnu ou mal formé", async () => {
    expect((await request(app).get("/health")).body).toEqual({ ok: true });
    expect((await request(app).get("/hotels")).body).toHaveLength(3);
    expect((await request(app).get("/chambres")).body).toHaveLength(32);

    for (const chemin of ["/chambres/999", "/chambres/abc", "/hotels/9/chambres"]) {
      const res = await request(app).get(chemin);
      expect(res.status).toBe(404);
      expect(res.body).toHaveProperty("erreur");
    }
  });

  it("TA-004 : la chambre 4, confirmée du 9 au 11 octobre, disparaît du 10 au 12 et revient du 11 au 13", async () => {
    const prise = await request(app).get("/chambres?date_debut=2026-10-10&date_fin=2026-10-12");
    expect(prise.body).toHaveLength(31);
    expect(prise.body.map((c) => c.id)).not.toContain(4);

    const libre = await request(app).get("/chambres?date_debut=2026-10-11&date_fin=2026-10-13");
    expect(libre.body).toHaveLength(32); // le jour de départ est libre

    // les autres critères, et un critère absurde qui rend 400 et jamais 500
    expect((await request(app).get("/chambres?hotel=1&capacite=4")).body).toHaveLength(2);
    expect((await request(app).get("/chambres?categorie=palace")).status).toBe(400);
  });

  it("TA-008 : un voyageur ne crée pas de chambre (403) ; un hôtelier ne touche pas à celles d'un autre hôtel (403)", async () => {
    const chambre = { numero: "999", categorie: "double", capacite: 2, prixNuit: 99 };
    const sansJeton = await request(app).post("/chambres").send(chambre);
    expect(sansJeton.status).toBe(401);

    const voyageuse = await request(app)
      .post("/chambres")
      .set("Authorization", `Bearer ${await jetonDe(...VOYAGEUSE)}`)
      .send(chambre);
    expect(voyageuse.status).toBe(403);

    const autreHotel = await request(app)
      .patch("/chambres/1")
      .set("Authorization", `Bearer ${await jetonDe(...HOTELIERE_BYZANCE)}`)
      .send({ prixNuit: 1 });
    expect(autreHotel.status).toBe(403);
  });

  it("l'hôtelier crée une chambre dans SON hôtel, la modifie puis la retire ; un corps invalide rend 400", async () => {
    const auth = { Authorization: `Bearer ${await jetonDe(...HOTELIER_AMOR)}` };

    const invalide = await request(app).post("/chambres").set(auth).send({ numero: "998", prixNuit: "cher" });
    expect(invalide.status).toBe(400);

    const creee = await request(app)
      .post("/chambres")
      .set(auth)
      .send({ numero: "998", categorie: "double", capacite: 2, prixNuit: 99, hotelId: 3 });
    expect(creee.status).toBe(201);
    expect(creee.body.hotelId).toBe(1); // l'hôtel vient du jeton, pas du corps

    const modifiee = await request(app).patch(`/chambres/${creee.body.id}`).set(auth).send({ prixNuit: 105 });
    expect(modifiee.body.prixNuit).toBe(105);

    expect((await request(app).delete(`/chambres/${creee.body.id}`).set(auth)).status).toBe(204);
  });
});
