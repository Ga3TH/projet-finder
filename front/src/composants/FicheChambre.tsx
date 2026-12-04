import { Link } from 'react-router-dom'
import type { Chambre, Hotel } from '../types'

interface FicheChambreProps {
  chambre: Chambre
  hotel: Hotel
  dateDebutInitiale: string
  dateFinInitiale: string
  onFermer: () => void
}

function FicheChambre({
  chambre,
  hotel,
  dateDebutInitiale,
  dateFinInitiale,
  onFermer,
}: FicheChambreProps) {
  const criteres = new URLSearchParams()
  if (dateDebutInitiale) criteres.set('date_debut', dateDebutInitiale)
  if (dateFinInitiale) criteres.set('date_fin', dateFinInitiale)
  const suffixe = criteres.size > 0 ? `?${criteres.toString()}` : ''

  return (
    <section
      aria-label={`Fiche de la chambre ${chambre.numero}`}
      className="carte space-y-2 border-amber-400/50"
    >
      <h2 className="text-xl font-semibold">Chambre {chambre.numero}</h2>
      <p className="text-slate-300">Catégorie : {chambre.categorie}</p>
      <p className="text-slate-300">
        Capacité : {chambre.capacite}{' '}
        {chambre.capacite === 1 ? 'personne' : 'personnes'}
      </p>
      <p className="text-slate-300">
        Prix par nuit :{' '}
        <span className="font-semibold text-amber-300">
          {chambre.prixNuit} €
        </span>
      </p>
      <p className="text-slate-300">{chambre.description}</p>
      <p className="text-slate-300">Hôtel : {hotel.nom}</p>
      <div className="flex flex-wrap gap-3 pt-3">
        <Link
          to={`/reserver/${chambre.id}${suffixe}`}
          className="btn-primaire"
        >
          Réserver cette chambre
        </Link>
        <button
          type="button"
          onClick={onFermer}
          className="btn-secondaire"
        >
          Fermer
        </button>
      </div>
    </section>
  )
}

export default FicheChambre
