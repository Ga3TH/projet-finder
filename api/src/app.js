// src/app.js : crée l'application et branche les routes, sans listen (les tests l'importent)
import "dotenv/config";
import express from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import specOpenApi from "./openapi.js";
import authRoutes from "./routes/auth.js";
import voyageursRoutes from "./routes/voyageurs.js";
import hotelsRoutes from "./routes/hotels.js";
import chambresRoutes from "./routes/chambres.js";
import reservationsRoutes from "./routes/reservations.js";

const app = express();

// Le front (port 5173) est une autre origine : on l'autorise, lui seul
app.use(cors({ origin: ["http://localhost:5173"] }));
app.use(express.json());

/**
 * @openapi
 * /health:
 *   get:
 *     tags: [Système]
 *     summary: État de l'API
 *     responses:
 *       200: { description: "{ ok: true }" }
 */
app.get("/health", (req, res) => res.json({ ok: true }));
app.use("/docs", swaggerUi.serve, swaggerUi.setup(specOpenApi));

// app.use recolle le préfixe devant chaque route du fichier
app.use("/auth", authRoutes);
app.use("/voyageurs", voyageursRoutes);
app.use("/hotels", hotelsRoutes);
app.use("/chambres", chambresRoutes);
app.use("/reservations", reservationsRoutes);

app.use((req, res) => res.status(404).json({ erreur: "Route introuvable" }));

// Dernier filet : toute erreur non prévue garde le format { erreur }
app.use((erreur, req, res, next) => {
  if (erreur.type === "entity.parse.failed") {
    return res.status(400).json({ erreur: "JSON mal formé" });
  }
  console.error(erreur);
  res.status(500).json({ erreur: "Erreur interne du serveur" });
});

export default app;
