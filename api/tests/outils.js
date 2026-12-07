// tests/outils.js : ce que les trois fichiers de tests partagent.
// Les tests passent par la VRAIE base : lancer `npx prisma db seed` avant `npm test`.
import request from "supertest";
import app from "../src/app.js";

export { app, request };

// Se connecte avec un compte du kit et rend son jeton
export async function jetonDe(email, motDePasse) {
  const res = await request(app).post("/auth/login").send({ email, motDePasse });
  return res.body.token;
}

export const VOYAGEUSE = ["a.morel@mail.example", "Voyage-2026!"]; // compte 4
export const AUTRE_VOYAGEUR = ["k.diallo@mail.example", "Voyage-2026!"]; // compte 5
export const HOTELIER_AMOR = ["ravel@amor.example", "Amor-2026!"]; // hôtel 1
export const HOTELIERE_BYZANCE = ["bianchi@byzance.example", "Byzance-2026!"]; // hôtel 2
