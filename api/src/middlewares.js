// src/middlewares.js : les portes de la chaîne, dans l'ordre où elles se posent sur une route
// P1 authRequis (qui parle ?) -> P2 exigeRole (en a-t-il le droit ?) -> P3 valider (le corps a-t-il la bonne forme ?)
// P4 est la route elle-même (404, puis appartenance 403, puis la décision).
import "dotenv/config";
import jwt from "jsonwebtoken";

// Le secret vient du .env, jamais du code : sans lui, l'API refuse de démarrer
export const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  throw new Error("JWT_SECRET manquant dans le fichier .env");
}

// P1 : lit le jeton de l'en-tête « Authorization: Bearer <jeton> » et pose sa charge utile sur req.user
export function authRequis(req, res, next) {
  const entete = req.headers.authorization ?? "";
  const jeton = entete.replace("Bearer ", "");
  try {
    req.user = jwt.verify(jeton, JWT_SECRET); // { userId, role, hotelId }
    next();
  } catch {
    // jeton absent, faux ou expiré : même réponse
    res.status(401).json({ erreur: "Jeton absent ou invalide" });
  }
}

// P2 : se pose APRÈS authRequis, car il lit req.user.role
export function exigeRole(...roles) {
  return (req, res, next) =>
    roles.includes(req.user.role)
      ? next()
      : res.status(403).json({ erreur: "Accès refusé pour ce rôle" });
}

// P3 : 400 avec le détail Zod si le corps est invalide, sinon remplace req.body par la version validée
export function valider(schema) {
  return (req, res, next) => {
    const resultat = schema.safeParse(req.body);
    if (!resultat.success) {
      return res.status(400).json({ erreur: "Corps invalide", erreurs: resultat.error.issues });
    }
    req.body = resultat.data;
    next();
  };
}

// req.params.id est une chaîne : on rend un entier valide, ou null (la route répond alors 404)
export function lireId(valeur) {
  const id = Number(valeur);
  return Number.isInteger(id) && id > 0 && id <= 2147483647 ? id : null;
}
