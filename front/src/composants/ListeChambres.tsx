// src/composants/ListeChambres.tsx : une ligne par chambre reçue en props, et un message si la liste est vide
import type { Chambre } from '../types'

type Props = {
  chambres: Chambre[]
  selection: Chambre | null
  onChoix: (chambre: Chambre) => void
}

export default function ListeChambres({ chambres, selection, onChoix }: Props) {
  if (chambres.length === 0) {
    return <p className="info-etat">Aucune chambre ne correspond à la recherche.</p>
  }

  return (
    <section className="space-y-3">
      <p className="text-sm text-slate-300">{chambres.length} chambres</p>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {chambres.map((chambre) => (
          // la clé est l'id : numero n'est unique qu'à l'intérieur d'un hôtel
          <li key={chambre.id}>
            <button
              type="button"
              aria-pressed={chambre.id === selection?.id}
              onClick={() => onChoix(chambre)}
              className="flex w-full justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/70 px-4 py-3 text-left hover:border-slate-600 aria-pressed:border-amber-400"
            >
              <span>
                <strong>{chambre.numero}</strong>
                <span className="text-slate-300"> — {chambre.categorie}, {chambre.capacite} pers. · {chambre.hotel.nom}</span>
              </span>
              <span className="font-semibold text-amber-300">{chambre.prixNuit} €</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
