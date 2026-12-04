import type { MouseEventHandler } from 'react'
import type { Chambre } from '../types'

interface ListeChambresProps {
  chambres: Chambre[]
  chambreSelectionneeId: number | null
  onChoix: (id: number) => void
}

function ListeChambres({
  chambres,
  chambreSelectionneeId,
  onChoix,
}: ListeChambresProps) {
  const creerGestionnaireSelection = (
    chambreId: number,
  ): MouseEventHandler<HTMLButtonElement> => () => {
    onChoix(chambreId)
  }

  if (chambres.length === 0) {
    return <p className="info-etat">Aucune chambre à afficher.</p>
  }

  return (
    <section className="space-y-3">
      <p className="text-sm font-medium text-slate-300">
        {chambres.length} chambres
      </p>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {chambres.map((chambre) => (
          <li key={chambre.id}>
            <button
              type="button"
              aria-pressed={chambre.id === chambreSelectionneeId}
              onClick={creerGestionnaireSelection(chambre.id)}
              className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/70 px-4 py-3 text-left transition hover:border-slate-600 hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 aria-pressed:border-amber-400 aria-pressed:bg-amber-400/10"
            >
              <span>
                <span className="font-semibold">{chambre.numero}</span>
                <span className="text-slate-300">
                  {' — '}
                  {chambre.categorie}, {chambre.capacite} pers.
                </span>
              </span>
              <span className="font-semibold text-amber-300">
                {chambre.prixNuit} €
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default ListeChambres
