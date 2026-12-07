// src/pages/MesReservations.tsx : GET /reservations/mine, et l'annulation (DELETE) qui recharge la liste
import { useEffect, useState } from 'react'
import { API, dateFr, messageErreur } from '../config'
import { enteteAuth } from '../auth'
import type { Reservation, Statut } from '../types'

const LIBELLES: Record<Statut, string> = {
  en_attente: 'En attente',
  confirmee: 'Confirmée',
  refusee: 'Refusée',
  annulee: 'Annulée',
}

export default function MesReservations() {
  const [reservations, setReservations] = useState<Reservation[]>([])
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState<string | null>(null)
  const [version, setVersion] = useState(0) // incrémenté après une action : l'effet relit la liste

  useEffect(() => {
    let annule = false
    fetch(`${API}/reservations/mine`, { headers: enteteAuth() })
      .then(async (r) => {
        if (!r.ok) throw new Error(await messageErreur(r))
        return r.json()
      })
      .then((data: Reservation[]) => {
        if (!annule) setReservations(data)
      })
      .catch((cause) => {
        if (!annule) setErreur(cause instanceof TypeError ? 'Service indisponible, réessayez plus tard.' : cause.message)
      })
      .finally(() => {
        if (!annule) setChargement(false)
      })
    return () => {
      annule = true
    }
  }, [version])

  async function annuler(id: number) {
    setErreur(null)
    try {
      const reponse = await fetch(`${API}/reservations/${id}`, { method: 'DELETE', headers: enteteAuth() })
      // refusée ou non, on relit la liste : React n'écoute rien, c'est le client qui redemande
      if (!reponse.ok) setErreur(await messageErreur(reponse))
      setVersion((v) => v + 1)
    } catch {
      setErreur('Service indisponible, réessayez plus tard.') // API arrêtée : aucune ligne ne change
    }
  }

  return (
    <main className="mx-auto max-w-4xl space-y-4 px-4 py-10">
      <h1 className="text-3xl font-bold">Mes réservations</h1>
      {erreur && <p role="alert" className="alerte">{erreur}</p>}
      {chargement && <p role="status" className="info-etat">Chargement de vos réservations…</p>}
      {!chargement && reservations.length === 0 && <p className="info-etat">Aucune réservation pour le moment.</p>}

      <ul className="space-y-3">
        {reservations.map((r) => (
          <li key={r.id} className="carte flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-semibold">Chambre {r.chambre.numero} ({r.chambre.hotel.nom})</p>
              <p className="text-sm text-slate-300">
                du {dateFr(r.dateArrivee)} au {dateFr(r.dateDepart)}, {r.nbPersonnes} pers. — <strong>{LIBELLES[r.statut]}</strong>
              </p>
            </div>
            {/* on n'annule que ce qui peut encore l'être */}
            {(r.statut === 'en_attente' || r.statut === 'confirmee') && (
              <button type="button" onClick={() => annuler(r.id)} className="btn-danger">Annuler</button>
            )}
          </li>
        ))}
      </ul>
    </main>
  )
}
