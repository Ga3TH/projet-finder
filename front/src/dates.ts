// Bornes des champs date : pas de date passée, pas d'année à 5 ou 6 chiffres.
export const DATE_MAX = '2100-12-31'

// La date du jour au format AAAA-MM-JJ, celui des champs <input type="date">.
export function aujourdhui(): string {
  return new Date().toISOString().slice(0, 10)
}
