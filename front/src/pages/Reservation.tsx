// src/pages/Reservation.tsx : affiche la chambre (GET /chambres/:id) puis envoie POST /reservations
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { API, messageErreur } from '../config'
import { enteteAuth } from '../auth'
import type { Chambre } from '../types'

const aujourdhui = new Date().toISOString().slice(0, 10)

export default function Reservation() {
  const { id } = useParams() // toujours une chaîne : '9', pas 9
  const [parametres] = useSearchParams() // les dates venues de la recherche, s'il y en a
  const navigate = useNavigate()
  const [chambre, setChambre] = useState<Chambre | null>(null)
  const [dateArrivee, setDateArrivee] = useState(parametres.get('date_debut') ?? '')
  const [dateDepart, setDateDepart] = useState(parametres.get('date_fin') ?? '')
  const [nbPersonnes, setNbPersonnes] = useState('1')
  const [demandeSpeciale, setDemandeSpeciale] = useState('')
  const [erreur, setErreur] = useState<string | null>(null)
  const [envoi, setEnvoi] = useState(false)

  useEffect(() => {
    let annule = false
    fetch(`${API}/chambres/${id}`)
      .then(async (r) => {
        if (!r.ok) throw new Error(await messageErreur(r))
        return r.json()
      })
      .then((data: Chambre) => {
        if (!annule) setChambre(data)
      })
      .catch((cause) => {
        if (!annule) setErreur(cause instanceof TypeError ? 'Service indisponible, réessayez plus tard.' : cause.message)
      })
    return () => {
      annule = true
    }
  }, [id])

  async function reserver(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setErreur(null)
    setEnvoi(true) // le bouton se grise : un double clic ne part qu'une fois
    try {
      const reponse = await fetch(`${API}/reservations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...enteteAuth() },
        // un champ de formulaire rend une chaîne : Number() pour la chambre et le nombre de personnes
        body: JSON.stringify({ chambreId: Number(id), dateArrivee, dateDepart, nbPersonnes: Number(nbPersonnes), demandeSpeciale }),
      })
      if (!reponse.ok) throw new Error(await messageErreur(reponse))
      navigate('/mes-reservations')
    } catch (cause) {
      setErreur(cause instanceof TypeError ? 'Service indisponible, réessayez plus tard.' : (cause as Error).message)
    } finally {
      setEnvoi(false)
    }
  }

  return (
    <main className="mx-auto max-w-2xl space-y-6 px-4 py-10">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Réserver</h1>
        <Link to="/recherche" className="lien-accent">Retour à la recherche</Link>
      </div>

      {!chambre && !erreur && <p role="status" className="info-etat">Chargement de la chambre…</p>}
      {erreur && <p role="alert" className="alerte">{erreur}</p>}
      {chambre && (
        <>
          <section className="carte space-y-1">
            <h2 className="text-xl font-semibold">Chambre {chambre.numero} — {chambre.hotel.nom}</h2>
            <p className="text-slate-300">{chambre.categorie}, {chambre.capacite} personne(s), {chambre.prixNuit} € la nuit</p>
            <p className="text-slate-300">{chambre.description}</p>
          </section>

          <form onSubmit={reserver} className="carte grid gap-4 sm:grid-cols-2">
            <label className="etiquette">
              Arrivée
              <input type="date" required min={aujourdhui} value={dateArrivee} onChange={(e) => setDateArrivee(e.target.value)} className="champ" />
            </label>
            <label className="etiquette">
              Départ
              <input type="date" required min={dateArrivee || aujourdhui} value={dateDepart} onChange={(e) => setDateDepart(e.target.value)} className="champ" />
            </label>
            <label className="etiquette">
              Nombre de personnes
              <input type="number" required min="1" max={chambre.capacite} value={nbPersonnes} onChange={(e) => setNbPersonnes(e.target.value)} className="champ" />
            </label>
            <label className="etiquette sm:col-span-2">
              Demande spéciale (facultatif)
              <textarea rows={3} maxLength={500} value={demandeSpeciale} onChange={(e) => setDemandeSpeciale(e.target.value)} className="champ" />
            </label>
            <button type="submit" disabled={envoi} className="btn-primaire sm:col-span-2">
              {envoi ? 'Réservation en cours…' : 'Réserver'}
            </button>
          </form>
        </>
      )}
    </main>
  )
}
