// src/composants/FicheChambre.tsx : le détail de la chambre sélectionnée, avec le lien vers la réservation
import { Link } from 'react-router-dom'
import type { Chambre, Hotel } from '../types'

type Props = {
  chambre: Chambre
  hotel: Hotel
  lienReserver: string // /reserver/:id, avec les dates de la recherche si elles sont connues
  onFermer: () => void
}

export default function FicheChambre({ chambre, hotel, lienReserver, onFermer }: Props) {
  return (
    <section className="carte space-y-2 border-amber-400/50">
      <h2 className="text-xl font-semibold">Chambre {chambre.numero}</h2>
      <p className="text-slate-300">{chambre.categorie}, {chambre.capacite} personne(s)</p>
      <p className="text-slate-300"><strong className="text-amber-300">{chambre.prixNuit} €</strong> la nuit</p>
      <p className="text-slate-300">{chambre.description}</p>
      <p className="text-slate-300">{hotel.nom}</p>
      <div className="flex gap-3 pt-2">
        <Link to={lienReserver} className="btn-primaire">Réserver cette chambre</Link>
        <button type="button" onClick={onFermer} className="btn-secondaire">Fermer</button>
      </div>
    </section>
  )
}
