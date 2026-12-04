import type { ReactNode } from 'react'
import type { Hotel } from '../types'

interface FicheHotelProps {
  hotel: Hotel
  children?: ReactNode
}

function FicheHotel({ hotel, children }: FicheHotelProps) {
  return (
    <section className="carte space-y-1">
      <h2 className="text-xl font-semibold">{hotel.nom}</h2>
      <p className="text-slate-300">{hotel.adresse}</p>
      <p className="text-slate-300">
        {hotel.codePostal} {hotel.ville}
      </p>
      <p className="text-slate-300">{hotel.description}</p>
      {children}
    </section>
  )
}

export default FicheHotel
