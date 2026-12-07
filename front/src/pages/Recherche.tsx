// src/pages/Recherche.tsx : appelle GET /chambres au chargement, puis à chaque soumission du formulaire
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { API, messageErreur } from '../config'
import type { Chambre, Criteres, Hotel } from '../types'
import FormulaireRecherche from '../composants/FormulaireRecherche'
import ListeChambres from '../composants/ListeChambres'
import FicheHotel from '../composants/FicheHotel'
import FicheChambre from '../composants/FicheChambre'

const AUCUN_CRITERE: Criteres = { hotel: '', date_debut: '', date_fin: '', capacite: '', prix_max: '', categorie: '' }

export default function Recherche() {
  const [criteres, setCriteres] = useState<Criteres>(AUCUN_CRITERE) // ce qu'on tape
  const [valides, setValides] = useState<Criteres>(AUCUN_CRITERE) // ce qu'on a soumis : l'effet en dépend
  const [version, setVersion] = useState(0) // relance l'appel même si on soumet deux fois les mêmes critères
  const [chambres, setChambres] = useState<Chambre[]>([])
  const [hotel, setHotel] = useState<Hotel | null>(null)
  const [selection, setSelection] = useState<Chambre | null>(null)
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState<string | null>(null)

  useEffect(() => {
    let annule = false // levé si l'effet est défait avant la réponse

    async function chercher() {
      try {
        // un champ vide ne part pas dans la query string
        const params = new URLSearchParams()
        for (const [cle, valeur] of Object.entries(valides)) {
          if (valeur !== '') params.set(cle, valeur)
        }
        const q = params.toString()
        const reponse = await fetch(`${API}/chambres${q ? '?' + q : ''}`)
        if (!reponse.ok) throw new Error(await messageErreur(reponse))
        const resultats: Chambre[] = await reponse.json()

        // un hôtel demandé : sa fiche s'affiche au-dessus des résultats
        let hotelDemande: Hotel | null = null
        if (valides.hotel) {
          const reponseHotel = await fetch(`${API}/hotels/${valides.hotel}`)
          if (!reponseHotel.ok) throw new Error(await messageErreur(reponseHotel))
          hotelDemande = await reponseHotel.json()
        }

        if (!annule) {
          setChambres(resultats)
          setHotel(hotelDemande)
        }
      } catch (cause) {
        if (!annule) {
          setErreur(cause instanceof TypeError ? 'Service indisponible, réessayez plus tard.' : (cause as Error).message)
        }
      } finally {
        if (!annule) setChargement(false)
      }
    }

    chercher()
    return () => {
      annule = true
    }
  }, [valides, version])

  // la soumission n'appelle pas fetch : elle change ce dont l'effet dépend
  function rechercher(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setChargement(true)
    setErreur(null)
    setSelection(null)
    setValides(criteres)
    setVersion((v) => v + 1)
  }

  // les dates de la recherche suivent jusqu'à la page de réservation
  const lienReserver = (chambre: Chambre) => {
    const dates = new URLSearchParams()
    if (valides.date_debut && valides.date_fin) {
      dates.set('date_debut', valides.date_debut)
      dates.set('date_fin', valides.date_fin)
    }
    return `/reserver/${chambre.id}${dates.size ? '?' + dates : ''}`
  }

  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4 py-10">
      <h1 className="text-3xl font-bold">Rechercher une chambre</h1>
      <FormulaireRecherche criteres={criteres} onChanger={setCriteres} onRechercher={rechercher} />

      {chargement && <p role="status" className="info-etat">Chargement...</p>}
      {erreur && <p role="alert" className="alerte">{erreur}</p>}
      {!chargement && !erreur && (
        <>
          {hotel && <FicheHotel hotel={hotel} />}
          <ListeChambres chambres={chambres} selection={selection} onChoix={setSelection} />
          {selection && (
            <FicheChambre
              chambre={selection}
              hotel={selection.hotel}
              lienReserver={lienReserver(selection)}
              onFermer={() => setSelection(null)}
            />
          )}
        </>
      )}
    </main>
  )
}
