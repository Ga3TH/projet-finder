import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import { app, prisma, comptes, voyageur, hotelier, jetons, initialiserTests } from "./helpers.js";
import { randomUUID } from "node:crypto";

describe("Etat et documentation", () => {
  initialiserTests();

  it("TA-001 — affiche l'état de l'API", async () => {
    const reponse = await request(app).get("/health");

    expect(reponse.status).toBe(200);
    expect(reponse.body).toEqual({ ok: true });
  });

  it("autorise le front local à appeler l'API depuis son origine", async () => {
    const origine = process.env.FRONTEND_ORIGIN ?? "http://localhost:5173";
    const reponse = await request(app)
      .get("/health")
      .set("Origin", origine);

    expect(reponse.status).toBe(200);
    expect(reponse.headers["access-control-allow-origin"]).toBe(origine);
  });

  it("répond au contrôle CORS préalable du navigateur", async () => {
    const origine = process.env.FRONTEND_ORIGIN ?? "http://localhost:5173";
    const reponse = await request(app)
      .options("/chambres")
      .set("Origin", origine)
      .set("Access-Control-Request-Method", "GET");

    expect(reponse.status).toBe(204);
    expect(reponse.headers["access-control-allow-origin"]).toBe(origine);
  });

  it("renvoie les erreurs inconnues et les JSON mal formés au format API", async () => {
    const routeInconnue = await request(app).get("/route-inconnue");
    const corpsInvalide = await request(app)
      .post("/auth/login")
      .set("Content-Type", "application/json")
      .send("{");

    expect(routeInconnue.status).toBe(404);
    expect(routeInconnue.body).toEqual({ erreur: "Route introuvable" });
    expect(corpsInvalide.status).toBe(400);
    expect(corpsInvalide.body).toHaveProperty("erreur");
  });

  it("Complement 23 — affiche l'état de l'API et sa documentation", async () => {
    const etat = await request(app).get("/health");
    const documentation = await request(app).get("/docs/openapi.json");

    expect(etat.status).toBe(200);
    expect(etat.body).toEqual({
      ok: true,
    });

    expect(documentation.status).toBe(200);
    expect(documentation.body.openapi).toBe("3.0.0");
  });
});
