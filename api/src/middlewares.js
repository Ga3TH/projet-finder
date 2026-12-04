import "dotenv/config";
import jwt from "jsonwebtoken";

// Pas de secret en dur : on refuse de démarrer sans JWT_SECRET
export const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  throw new Error("JWT_SECRET manquant dans le fichier .env");
}

// Transitions possibles pour le statut d'une réservation
export const TRANSITIONS_AUTORISEES = {
  en_attente: ["confirmee", "refusee", "annulee"],
  confirmee: ["annulee"],
  refusee: [],
  annulee: [],
};

export function transitionReservationAutorisee(statutActuel, statutVoulu) {
  return (TRANSITIONS_AUTORISEES[statutActuel] ?? []).includes(statutVoulu);
}

// Lit un id d'URL : renvoie null si ce n'est pas un entier positif valide
export function lireId(valeur) {
  const id = Number(valeur);
  return Number.isInteger(id) && id > 0 && id <= 2147483647 ? id : null;
}

export function validerSchema(schema) {
  return (req, res, next) => {
    const resultat = schema.safeParse(req.body);

    if (!resultat.success) {
      // erreurs = issues Zod ; erreur = message simple pour garder le format { erreur }
      return res.status(400).json({
        erreur: "Corps invalide",
        erreurs: resultat.error.issues,
      });
    }

    req.body = resultat.data;
    return next();
  };
}

export function authentifier(req, res, next) {
  const authorization = req.headers.authorization ?? "";
  const token = authorization.startsWith("Bearer ")
    ? authorization.slice(7)
    : null;

  if (!token) {
    return res.status(401).json({ erreur: "Jeton absent ou invalide" });
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    req.utilisateur = payload;
    return next();
  } catch {
    return res.status(401).json({ erreur: "Jeton invalide" });
  }
}

export function exigeRole(...rolesAutorises) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ erreur: "Authentification requise" });
    }

    if (rolesAutorises.length > 0 && !rolesAutorises.includes(req.user.role)) {
      return res.status(403).json({ erreur: "Rôle insuffisant" });
    }

    return next();
  };
}
