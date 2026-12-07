# Finder

Réservation de chambres d'hôtel pour le groupement Amor, Byzance, Caraïbes : une API Express + Prisma + MySQL, un front React + TypeScript.

## Démarrer

Prérequis : Node 24, MySQL démarré (Laragon).

```powershell
cd api ; npm install
Copy-Item .env.example .env        # puis remplir PORT, DATABASE_URL (base finder) et JWT_SECRET
npx prisma migrate dev ; npx prisma db seed
npm run dev                        # http://localhost:3000/health -> {"ok":true}, doc sur /docs

cd ..\front ; npm install ; npm run dev   # http://localhost:5173
```

Tests de l'API : `npx prisma db seed` puis `npm test` dans `api/` (10 tests).
Comptes de démo : `a.morel@mail.example` / `Voyage-2026!` (voyageuse), `ravel@amor.example` / `Amor-2026!` (hôtelier de l'Amor).

## Structure

| Dossier | Rôle |
| --- | --- |
| `api/finder-data/` | le kit, jamais modifié |
| `api/prisma/` | schéma, migrations, seed |
| `api/src/` | `app.js` (application), `server.js` (écoute), `middlewares.js`, `schemas.js` (Zod), `routes/` (une ressource par fichier) |
| `api/tests/` | tests Vitest + Supertest |
| `front/src/` | `pages/`, `composants/`, `auth.ts` (jeton en mémoire), `config.ts` (adresse de l'API), `types.ts` |
| `docs/` | spec, recette, décisions (ADR) |
