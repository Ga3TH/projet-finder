// src/auth.ts : le jeton en mémoire, jamais dans localStorage.
// Une variable de module vit tant que l'onglet est ouvert : un rechargement (F5) déconnecte, c'est voulu.
let jetonCourant: string | null = null

export const jeton = (): string | null => jetonCourant
export const setJeton = (t: string | null): void => {
  jetonCourant = t
}

// En-tête à ajouter à chaque appel protégé
export const enteteAuth = () => ({ Authorization: `Bearer ${jetonCourant}` })
