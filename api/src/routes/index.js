import { Router } from "express";

const router = Router();

/**
 * @openapi
 * /health:
 *   get:
 *     tags: [Système]
 *     summary: Vérifier que l'API répond
 *     operationId: verifierSante
 *     responses:
 *       '200':
 *         description: API disponible.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 ok:
 *                   type: boolean
 *                   example: true
 */
router.get("/health", (req, res) => {
  res.json({ ok: true });
});

export default router;
