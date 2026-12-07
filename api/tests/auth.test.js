// tests/auth.test.js : inscription et connexion (3 tests)
import { afterAll, describe, expect, it } from "vitest";
import jwt from "jsonwebtoken";
import prisma from "../src/prisma.js";
import { app, request, VOYAGEUSE } from "./outils.js";

const EMAIL_TEST = "test.inscription@mail.example";

afterAll(async () => {
  // on ne laisse en base que ce que le kit contient
  await prisma.compte.deleteMany({ where: { email: EMAIL_TEST } });
  await prisma.$disconnect();
});

describe("auth", () => {
  it("TA-001 / TA-002 : inscrit toujours un voyageur, sans renvoyer le mot de passe, et refuse un email déjà pris", async () => {
    const corps = { email: EMAIL_TEST, motDePasse: "Voyage-2026!", nom: "Test", prenom: "Léa", role: "hotelier", hotelId: 1 };

    const res = await request(app).post("/auth/register").send(corps);
    expect(res.status).toBe(201);
    expect(res.body.role).toBe("voyageur"); // le rôle du corps est ignoré
    expect(res.body).not.toHaveProperty("motDePasse");

    const doublon = await request(app).post("/auth/register").send(corps);
    expect(doublon.status).toBe(409);
    expect(doublon.body).toHaveProperty("erreur");
  });

  it("TA-003 : refuse un mot de passe de moins de 8 caractères (400 avec le détail)", async () => {
    const res = await request(app)
      .post("/auth/register")
      .send({ email: "court@mail.example", motDePasse: "1234567", nom: "A", prenom: "B" });
    expect(res.status).toBe(400);
    expect(res.body.erreurs[0].path).toEqual(["motDePasse"]);
  });

  it("TA-003 : la connexion rend un jeton { userId, role, hotelId } ; email inconnu et mauvais mot de passe rendent la même 401", async () => {
    const [email, motDePasse] = VOYAGEUSE;
    const ok = await request(app).post("/auth/login").send({ email, motDePasse });
    expect(ok.status).toBe(200);
    expect(jwt.decode(ok.body.token)).toMatchObject({ userId: 4, role: "voyageur", hotelId: null });

    const mauvais = await request(app).post("/auth/login").send({ email, motDePasse: "faux-mot-de-passe" });
    const inconnu = await request(app).post("/auth/login").send({ email: "inconnu@mail.example", motDePasse: "x" });
    expect(mauvais.status).toBe(401);
    expect(inconnu.status).toBe(401);
    expect(inconnu.body).toEqual(mauvais.body);
  });
});
