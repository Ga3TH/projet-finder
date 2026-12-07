// src/composants/FormulaireRecherche.tsx : les six critères de GET /chambres, en champs contrôlés
import type { ChangeEvent, FormEvent } from 'react'
import type { Criteres } from '../types'

const CATEGORIES = ['simple', 'double', 'familiale', 'suite']

type Props = {
  criteres: Criteres
  onChanger: (criteres: Criteres) => void
  onRechercher: (e: FormEvent<HTMLFormElement>) => void
}

export default function FormulaireRecherche({ criteres, onChanger, onRechercher }: Props) {
  // copie de l'objet, puis la seule clé qui change (le name du champ)
  const changer = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    onChanger({ ...criteres, [e.target.name]: e.target.value })

  return (
    <form onSubmit={onRechercher} className="carte grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <label className="etiquette">
        Hôtel (numéro 1, 2 ou 3)
        <input name="hotel" type="number" min="1" value={criteres.hotel} onChange={changer} className="champ" />
      </label>
      <label className="etiquette">
        Arrivée
        <input name="date_debut" type="date" value={criteres.date_debut} onChange={changer} className="champ" />
      </label>
      <label className="etiquette">
        Départ
        <input name="date_fin" type="date" min={criteres.date_debut} value={criteres.date_fin} onChange={changer} className="champ" />
      </label>
      <label className="etiquette">
        Personnes
        <input name="capacite" type="number" min="1" value={criteres.capacite} onChange={changer} className="champ" />
      </label>
      <label className="etiquette">
        Prix max. par nuit (€)
        <input name="prix_max" type="number" min="1" value={criteres.prix_max} onChange={changer} className="champ" />
      </label>
      <label className="etiquette">
        Catégorie
        <select name="categorie" value={criteres.categorie} onChange={changer} className="champ">
          <option value="">Toutes</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </label>
      <button type="submit" className="btn-primaire sm:col-span-2 lg:col-span-3">Rechercher</button>
    </form>
  )
}
