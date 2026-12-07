// src/composants/FicheHotel.tsx : la fiche d'un hôtel reçu en props
import type { Hotel } from '../types'

export default function FicheHotel({ hotel }: { hotel: Hotel }) {
  return (
    <section className="carte space-y-1">
      <h2 className="text-xl font-semibold">{hotel.nom}</h2>
      <p className="text-slate-300">{hotel.adresse}</p>
      <p className="text-slate-300">{hotel.codePostal} {hotel.ville}</p>
      <p className="text-slate-300">{hotel.description}</p>
    </section>
  )
}
