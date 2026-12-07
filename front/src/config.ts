// src/config.ts : l'adresse de l'API, écrite ici et nulle part ailleurs
export const API = 'http://localhost:3000'

// Lit le message { erreur } d'une réponse refusée par l'API
export async function messageErreur(reponse: Response): Promise<string> {
  const corps: { erreur?: string } | null = await reponse.json().catch(() => null)
  return corps?.erreur ?? `Erreur HTTP ${reponse.status}`
}

// Les dates arrivent en ISO (2026-10-09T00:00:00.000Z) : on les affiche en français
export function dateFr(iso: string): string {
  return new Date(iso).toLocaleDateString('fr-FR', { timeZone: 'UTC' })
}
