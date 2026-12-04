import { useEffect, useState } from 'react'
import type { FormEventHandler } from 'react'
import { API } from '../config'
import FicheChambre from '../composants/FicheChambre'
import FicheHotel from '../composants/FicheHotel'
import FormulaireRecherche from '../composants/FormulaireRecherche'
import ListeChambres from '../composants/ListeChambres'
import {
  messageErreurApi,
  type Chambre,
  type CriteresRecherche,
  type Hotel,
} from '../types'

const criteresInitiaux: CriteresRecherche = {
  hotel: '',
  date_debut: '',
  date_fin: '',
  capacite: '',
  prix_max: '',
  categorie: '',
}

function AccueilPage() {
  const [criteres, setCriteres] = useState<CriteresRecherche>(criteresInitiaux)
  const [criteresValides, setCriteresValides] =
    useState<CriteresRecherche>(criteresInitiaux)
  const [versionRecherche, setVersionRecherche] = useState(0)
  const [chambres, setChambres] = useState<Chambre[]>([])
  const [hotelCible, setHotelCible] = useState<Hotel | null>(null)
  const [chambreSelectionneeId, setChambreSelectionneeId] =
    useState<number | null>(null)
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState<string | null>(null)
  const [erreurFormulaire, setErreurFormulaire] = useState<string | null>(null)

  useEffect(() => {
    let annule = false

    async function rechercher() {
      try {
        const parametres = new URLSearchParams()
        for (const [cle, valeur] of Object.entries(criteresValides)) {
          if (valeur !== '') {
            parametres.set(cle, valeur)
          }
        }

        const suffixe = parametres.size > 0 ? `?${parametres}` : ''
        const reponseChambres = await fetch(`${API}/chambres${suffixe}`)
        if (!reponseChambres.ok) {
          let corps: unknown
          try {
            corps = await reponseChambres.json()
          } catch {
            corps = null
          }
          throw new Error(
            messageErreurApi(
              corps,
              `La recherche a échoué (HTTP ${reponseChambres.status}).`,
            ),
          )
        }

        const resultats: unknown = await reponseChambres.json()
        if (!Array.isArray(resultats)) {
          throw new Error("La réponse de l'API n'est pas une liste de chambres.")
        }

        let hotelTrouve: Hotel | null = null
        const rechercheHotel = criteresValides.hotel.trim()
        if (rechercheHotel !== '') {
          if (/^\d+$/.test(rechercheHotel)) {
            const reponseHotel = await fetch(
              `${API}/hotels/${encodeURIComponent(rechercheHotel)}`,
            )
            const donnees: unknown = await reponseHotel.json().catch(() => null)
            if (!reponseHotel.ok) {
              throw new Error(
                messageErreurApi(
                  donnees,
                  `Hôtel introuvable (HTTP ${reponseHotel.status}).`,
                ),
              )
            }
            hotelTrouve = donnees as Hotel
          } else {
            const reponseHotels = await fetch(`${API}/hotels`)
            if (!reponseHotels.ok) {
              throw new Error(
                `Impossible de charger les hôtels (HTTP ${reponseHotels.status}).`,
              )
            }
            const hotels: unknown = await reponseHotels.json()
            if (!Array.isArray(hotels)) {
              throw new Error("La réponse de l'API n'est pas une liste d'hôtels.")
            }
            const rechercheNormalisee = rechercheHotel.toLocaleLowerCase()
            hotelTrouve =
              (hotels as Hotel[]).find((hotel) =>
                hotel.nom.toLocaleLowerCase().includes(rechercheNormalisee),
              ) ?? null
            if (!hotelTrouve) {
              throw new Error("Aucun hôtel ne correspond à cette recherche.")
            }
          }
        }

        if (!annule) {
          setChambres(resultats as Chambre[])
          setHotelCible(hotelTrouve)
        }
      } catch (cause) {
        if (!annule) {
          setErreur(
            cause instanceof TypeError
              ? 'Service indisponible, réessayez plus tard.'
              : cause instanceof Error
                ? cause.message
                : "Une erreur inattendue empêche la recherche.",
          )
        }
      } finally {
        if (!annule) {
          setChargement(false)
        }
      }
    }

    rechercher()
    return () => {
      annule = true
    }
  }, [criteresValides, versionRecherche])

  const rechercherAvecCriteres: FormEventHandler<HTMLFormElement> = (event) => {
    event.preventDefault()
    setErreurFormulaire(null)

    if (Boolean(criteres.date_debut) !== Boolean(criteres.date_fin)) {
      setErreurFormulaire("Renseignez les deux dates ou laissez-les vides.")
      return
    }
    if (criteres.date_debut && criteres.date_debut >= criteres.date_fin) {
      setErreurFormulaire("La date d’arrivée doit précéder la date de départ.")
      return
    }

    setChargement(true)
    setErreur(null)
    setChambreSelectionneeId(null)
    setCriteresValides({ ...criteres })
    setVersionRecherche((version) => version + 1)
  }

  const fermerFicheChambre = () => setChambreSelectionneeId(null)

  const chambreSelectionnee = chambres.find(
    (chambre) => chambre.id === chambreSelectionneeId,
  )

  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4 py-10">
      <h1 className="text-3xl font-bold tracking-tight">Rechercher une chambre</h1>
      <FormulaireRecherche
        criteres={criteres}
        onChanger={setCriteres}
        onRechercher={rechercherAvecCriteres}
      />
      {erreurFormulaire && (
        <p
          role="alert"
          className="alerte"
        >
          {erreurFormulaire}
        </p>
      )}
      {chargement && (
        <p role="status" className="info-etat">
          Chargement...
        </p>
      )}
      {!chargement && erreur && (
        <p
          role="alert"
          className="alerte"
        >
          {erreur}
        </p>
      )}
      {!chargement && !erreur && hotelCible && (
        <FicheHotel hotel={hotelCible} />
      )}
      {!chargement && !erreur && (
        <>
          <ListeChambres
            chambres={chambres}
            chambreSelectionneeId={chambreSelectionneeId}
            onChoix={setChambreSelectionneeId}
          />
          {chambreSelectionnee && (
            <FicheChambre
              chambre={chambreSelectionnee}
              hotel={chambreSelectionnee.hotel}
              dateDebutInitiale={criteresValides.date_debut}
              dateFinInitiale={criteresValides.date_fin}
              onFermer={fermerFicheChambre}
            />
          )}
        </>
      )}
    </main>
  )
}

export default AccueilPage
