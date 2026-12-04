import type { ChangeEvent, FormEventHandler } from 'react'
import type { CriteresRecherche } from '../types'
import { DATE_MAX } from '../dates'

const categories = ['simple', 'double', 'familiale', 'suite']

const classeLabel = 'flex flex-col gap-1 text-sm font-medium text-slate-300'
const classeChamp =
  'champ'

interface FormulaireRechercheProps {
  criteres: CriteresRecherche
  onChanger: (criteres: CriteresRecherche) => void
  onRechercher: FormEventHandler<HTMLFormElement>
}

function FormulaireRecherche({
  criteres,
  onChanger,
  onRechercher,
}: FormulaireRechercheProps) {
  const changer = (
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = event.target
    onChanger({ ...criteres, [name]: value })
  }

  return (
    <form
      onSubmit={onRechercher}
      className="carte grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
    >
      <label className={classeLabel}>
        Hôtel
        <input
          name="hotel"
          value={criteres.hotel}
          onChange={changer}
          placeholder="Nom ou identifiant"
          className={classeChamp}
        />
      </label>
      <label className={classeLabel}>
        Arrivée
        <input
          type="date"
          name="date_debut"
          max={DATE_MAX}
          value={criteres.date_debut}
          onChange={changer}
          className={classeChamp}
        />
      </label>
      <label className={classeLabel}>
        Départ
        <input
          type="date"
          name="date_fin"
          min={criteres.date_debut || undefined}
          max={DATE_MAX}
          value={criteres.date_fin}
          onChange={changer}
          className={classeChamp}
        />
      </label>
      <label className={classeLabel}>
        Personnes
        <input
          type="number"
          name="capacite"
          min="1"
          value={criteres.capacite}
          onChange={changer}
          className={classeChamp}
        />
      </label>
      <label className={classeLabel}>
        Prix max. par nuit (€)
        <input
          type="number"
          name="prix_max"
          min="0"
          value={criteres.prix_max}
          onChange={changer}
          className={classeChamp}
        />
      </label>
      <label className={classeLabel}>
        Catégorie
        <select
          name="categorie"
          value={criteres.categorie}
          onChange={changer}
          className={classeChamp}
        >
          <option value="">Toutes</option>
          {categories.map((categorie) => (
            <option key={categorie} value={categorie}>
              {categorie}
            </option>
          ))}
        </select>
      </label>
      <button
        type="submit"
        className="btn-primaire sm:col-span-2 lg:col-span-3"
      >
        Rechercher
      </button>
    </form>
  )
}

export default FormulaireRecherche
